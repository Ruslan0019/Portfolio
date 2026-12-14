"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHAT_MAX_INPUT_CHARS,
  CHAT_STORAGE_KEY,
  ChatApiError,
  chatErrorMessage,
  createClientMessageId,
  fetchChatHistory,
  isAbortError,
  streamChat,
} from "@/lib/ai-chat";
import type { ChatUiMessage } from "@/types/ai";
import {
  applyDelta,
  applyDone,
  applyFailure,
  applyInterrupted,
  applyMeta,
  startExchange,
} from "./chatMessages";
import type {
  ChatErrorState,
  ChatSession,
  ChatStatus,
  FailedSend,
} from "./chatTypes";

export interface UseChatSessionOptions {
  /**
   * Загружать историю сразу при монтировании.
   *
   * По умолчанию `false`: страница вызывает `ensureHydrated` сама, а виджет —
   * только когда пользователь его открыл. Так мы не делаем лишний запрос на
   * каждой странице сайта.
   */
  autoHydrate?: boolean;
}

export function useChatSession({
  autoHydrate = false,
}: UseChatSessionOptions = {}): ChatSession {
  const [messages, setMessages] = useState<ChatUiMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [hydrating, setHydrating] = useState(true);
  const [chatError, setChatError] = useState<ChatErrorState | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [failedSend, setFailedSend] = useState<FailedSend | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  const mountedRef = useRef(true);
  const hydratedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const historyAbortRef = useRef<AbortController | null>(null);
  const conversationIdRef = useRef<string | null>(null);
  const assistantIdRef = useRef<string | null>(null);
  const receivedDeltaRef = useRef(false);

  const isBusy = status === "sending" || status === "streaming";
  const referenceNow = now > 0 ? now : Date.now();
  const cooldownSeconds =
    cooldownUntil === null
      ? 0
      : Math.max(0, Math.ceil((cooldownUntil - referenceNow) / 1000));

  const rememberConversation = useCallback((id: string | null) => {
    conversationIdRef.current = id;
    setConversationId(id);

    try {
      if (id) {
        window.localStorage.setItem(CHAT_STORAGE_KEY, id);
      } else {
        window.localStorage.removeItem(CHAT_STORAGE_KEY);
      }
    } catch {
      // localStorage может быть недоступен в приватном режиме.
    }
  }, []);

  const loadHistory = useCallback(
    async (storedId: string) => {
      historyAbortRef.current?.abort();

      const controller = new AbortController();
      historyAbortRef.current = controller;

      setHydrating(true);
      setHistoryError(null);

      try {
        const history = await fetchChatHistory(storedId, controller.signal);

        if (!mountedRef.current || controller.signal.aborted) return;

        setMessages(history.messages.map((message) => ({ ...message })));
      } catch (error) {
        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          isAbortError(error)
        ) {
          return;
        }

        if (
          error instanceof ChatApiError &&
          (error.code === "CONVERSATION_NOT_FOUND" ||
            error.code === "VALIDATION_FAILED")
        ) {
          rememberConversation(null);
          setMessages([]);
          return;
        }

        setHistoryError(chatErrorMessage(error));
      } finally {
        if (mountedRef.current && !controller.signal.aborted) {
          setHydrating(false);
        }
      }
    },
    [rememberConversation],
  );

  const ensureHydrated = useCallback(() => {
    if (hydratedRef.current) return;

    hydratedRef.current = true;

    let stored: string | null = null;

    try {
      stored = window.localStorage.getItem(CHAT_STORAGE_KEY);
    } catch {
      stored = null;
    }

    if (stored) {
      conversationIdRef.current = stored;
      setConversationId(stored);
      void loadHistory(stored);
    } else {
      setHydrating(false);
    }
  }, [loadHistory]);

  useEffect(() => {
    mountedRef.current = true;

    if (autoHydrate) {
      ensureHydrated();
    }

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      historyAbortRef.current?.abort();
    };
  }, [autoHydrate, ensureHydrated]);

  useEffect(() => {
    if (cooldownUntil === null) return;

    const tick = () => {
      const timestamp = Date.now();
      setNow(timestamp);

      if (timestamp >= cooldownUntil) {
        setCooldownUntil(null);
      }
    };

    tick();
    const interval = window.setInterval(tick, 500);

    return () => window.clearInterval(interval);
  }, [cooldownUntil]);

  async function runSend(rawText: string, retry?: FailedSend): Promise<void> {
    const text = rawText.trim();

    if (!text || hydrating || isBusy) return;
    if (cooldownUntil !== null && Date.now() < cooldownUntil) return;

    if (text.length > CHAT_MAX_INPUT_CHARS) {
      setChatError({
        code: "VALIDATION_FAILED",
        message: `Сообщение длиннее ${CHAT_MAX_INPUT_CHARS} символов. Сократите текст.`,
        retryable: false,
      });
      setFailedSend(null);
      return;
    }

    const clientMessageId = retry?.clientMessageId ?? createClientMessageId();
    const assistantId = retry?.assistantId ?? `assistant-${clientMessageId}`;
    const localUserId = `local-user-${clientMessageId}`;
    const isRetry = Boolean(retry);

    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;
    assistantIdRef.current = assistantId;
    receivedDeltaRef.current = false;

    setChatError(null);
    setHistoryError(null);
    setFailedSend(null);
    setCooldownUntil(null);
    setStatus("sending");
    setMessages((previous) =>
      startExchange(previous, {
        text,
        localUserId,
        assistantId,
        isRetry,
        createdAt: new Date().toISOString(),
      }),
    );

    const isActive = (): boolean =>
      mountedRef.current &&
      abortRef.current === controller &&
      !controller.signal.aborted;

    try {
      await streamChat(
        {
          conversationId: conversationIdRef.current ?? undefined,
          message: text,
          clientMessageId,
        },
        {
          onMeta: ({ conversationId: id, userMessage }) => {
            if (!isActive()) return;

            rememberConversation(id);
            setStatus("streaming");
            setMessages((previous) =>
              applyMeta(previous, localUserId, userMessage),
            );
          },
          onDelta: (chunk) => {
            if (!isActive()) return;

            receivedDeltaRef.current = true;
            setStatus("streaming");
            setMessages((previous) =>
              applyDelta(previous, assistantId, chunk),
            );
          },
          onDone: (assistantMessage) => {
            if (!isActive()) return;

            assistantIdRef.current = null;
            setStatus("idle");
            setMessages((previous) =>
              applyDone(previous, assistantId, assistantMessage),
            );
            setFailedSend(null);
            setChatError(null);
          },
        },
        controller.signal,
      );
    } catch (error) {
      if (!mountedRef.current || abortRef.current !== controller) return;

      if (isAbortError(error) || controller.signal.aborted) {
        assistantIdRef.current = null;
        setStatus("idle");
        setMessages((previous) =>
          applyInterrupted(previous, assistantId, localUserId),
        );
        return;
      }

      const apiError =
        error instanceof ChatApiError
          ? error
          : new ChatApiError({
              code: "NETWORK_ERROR",
              message: error instanceof Error ? error.message : undefined,
            });

      if (apiError.code === "CONVERSATION_NOT_FOUND") {
        rememberConversation(null);
      }

      assistantIdRef.current = null;
      setStatus("error");

      const hasPartial = receivedDeltaRef.current;

      setMessages((previous) =>
        applyFailure(previous, assistantId, localUserId, hasPartial),
      );

      const retryAfterSeconds =
        apiError.retryAfterSeconds ??
        (apiError.code === "AI_RATE_LIMITED" ? 30 : undefined);

      if (retryAfterSeconds) {
        setNow(Date.now());
        setCooldownUntil(Date.now() + retryAfterSeconds * 1000);
      }

      setChatError({
        code: apiError.code,
        message: chatErrorMessage(apiError),
        retryable: apiError.retryable,
      });

      setFailedSend(
        apiError.retryable
          ? { message: text, clientMessageId, assistantId }
          : null,
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }

  function send(text: string): void {
    const trimmed = text.trim();

    if (!trimmed || hydrating || isBusy) return;
    if (cooldownUntil !== null && Date.now() < cooldownUntil) return;

    void runSend(trimmed);
  }

  function retry(): void {
    if (!failedSend || cooldownSeconds > 0) return;

    void runSend(failedSend.message, failedSend);
  }

  function stop(): void {
    const assistantId = assistantIdRef.current;
    const clientMessageId = assistantId?.startsWith("assistant-")
      ? assistantId.slice("assistant-".length)
      : null;
    const localUserId = clientMessageId
      ? `local-user-${clientMessageId}`
      : null;

    abortRef.current?.abort();
    abortRef.current = null;
    assistantIdRef.current = null;
    setStatus("idle");

    if (!assistantId || !localUserId) return;

    setMessages((previous) =>
      applyInterrupted(previous, assistantId, localUserId),
    );
  }

  function newChat(): void {
    if (
      messages.length > 0 &&
      !window.confirm(
        "Начать новый диалог? Текущая переписка закроется в этом окне.",
      )
    ) {
      return;
    }

    abortRef.current?.abort();
    abortRef.current = null;
    historyAbortRef.current?.abort();
    assistantIdRef.current = null;
    conversationIdRef.current = null;

    setMessages([]);
    setStatus("idle");
    setChatError(null);
    setHistoryError(null);
    setFailedSend(null);
    setCooldownUntil(null);
    setHydrating(false);
    rememberConversation(null);

    hydratedRef.current = true;
  }

  function retryHistory(): void {
    const stored =
      conversationIdRef.current ??
      (() => {
        try {
          return window.localStorage.getItem(CHAT_STORAGE_KEY);
        } catch {
          return null;
        }
      })();

    if (!stored) {
      setHistoryError(null);
      setHydrating(false);
      return;
    }

    void loadHistory(stored);
  }

  function dismissHistoryError(): void {
    setHistoryError(null);
  }

  function dismissError(): void {
    setChatError(null);
    setFailedSend(null);
    setCooldownUntil(null);
    setStatus((previous) => (previous === "error" ? "idle" : previous));
  }

  return {
    messages,
    status,
    hydrating,
    conversationId,
    error: chatError,
    historyError,
    isBusy,
    cooldownSeconds,
    canRetry: failedSend !== null && cooldownSeconds === 0,
    ensureHydrated,
    send,
    retry,
    stop,
    newChat,
    retryHistory,
    dismissHistoryError,
    dismissError,
  };
}
