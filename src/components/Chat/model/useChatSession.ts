"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHAT_MAX_INPUT_CHARS,
  CHAT_MODEL_STORAGE_KEY,
  ChatApiError,
  chatErrorMessage,
  createClientMessageId,
  fetchAiModels,
  fetchChatHistory,
  fetchConversationsList,
  isAbortError,
  streamChat,
  type ConversationItem,
} from "@/lib/ai-chat";
import type { AiModelInfo, ChatUiMessage } from "@/types/ai";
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
   * Load history immediately on mount.
   *
   * Defaults to `false`: the page calls `ensureHydrated` itself, and the
   * widget only when the user opens it. That avoids an extra request on every
   * page of the site.
   */
  autoHydrate?: boolean;
}

export function useChatSession({
  autoHydrate = false,
}: UseChatSessionOptions = {}): ChatSession {
  const [messages, setMessages] = useState<ChatUiMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [hydrating, setHydrating] = useState(true);
  const [chatError, setChatError] = useState<ChatErrorState | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [failedSend, setFailedSend] = useState<FailedSend | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  const [models, setModels] = useState<AiModelInfo[]>([]);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [activeModel, setActiveModel] = useState<AiModelInfo | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [conversationsError, setConversationsError] = useState<string | null>(
    null,
  );

  const mountedRef = useRef(true);
  const hydratedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const historyAbortRef = useRef<AbortController | null>(null);
  const modelsAbortRef = useRef<AbortController | null>(null);
  const conversationsAbortRef = useRef<AbortController | null>(null);
  const conversationIdRef = useRef<string | null>(null);
  const assistantIdRef = useRef<string | null>(null);
  const receivedDeltaRef = useRef(false);

  const modelsRef = useRef<AiModelInfo[]>([]);
  const modelsLoadedRef = useRef(false);
  const modelsErrorRef = useRef<string | null>(null);
  const modelsLoadingRef = useRef(false);
  const selectedModelRef = useRef<string | null>(null);
  const activeModelRef = useRef<AiModelInfo | null>(null);

  const isBusy = status === "sending" || status === "streaming";
  const referenceNow = now > 0 ? now : Date.now();
  const cooldownSeconds =
    cooldownUntil === null
      ? 0
      : Math.max(0, Math.ceil((cooldownUntil - referenceNow) / 1000));

  const rememberConversation = useCallback((id: string | null) => {
    conversationIdRef.current = id;
    setConversationId(id);
  }, []);

  const rememberModel = useCallback((model: AiModelInfo | null) => {
    activeModelRef.current = model;
    setActiveModel(model);

    const key = model?.key ?? null;
    selectedModelRef.current = key;
    setSelectedModel(key);

    try {
      if (key) {
        window.localStorage.setItem(CHAT_MODEL_STORAGE_KEY, key);
      } else {
        window.localStorage.removeItem(CHAT_MODEL_STORAGE_KEY);
      }
    } catch {
      // localStorage may be unavailable in private mode.
    }
  }, []);

  const loadModels = useCallback(async () => {
    if (modelsLoadingRef.current) return;

    modelsLoadingRef.current = true;
    const controller = new AbortController();
    modelsAbortRef.current = controller;

    try {
      const data = await fetchAiModels(controller.signal);

      if (!mountedRef.current || controller.signal.aborted) return;

      modelsRef.current = data.models;
      modelsLoadedRef.current = true;
      modelsErrorRef.current = null;
      setModels(data.models);
      setModelsLoaded(true);
      setModelsError(null);

      let stored: string | null = selectedModelRef.current;
      if (!stored) {
        try {
          stored = window.localStorage.getItem(CHAT_MODEL_STORAGE_KEY);
        } catch {
          stored = null;
        }
      }

      const candidate =
        data.models.find((model) => model.key === stored) ??
        data.models.find((model) => model.key === data.defaultModel) ??
        data.models[0] ??
        null;

      rememberModel(candidate);
    } catch (error) {
      if (
        !mountedRef.current ||
        controller.signal.aborted ||
        isAbortError(error)
      ) {
        return;
      }

      const message = chatErrorMessage(error);
      modelsLoadedRef.current = true;
      modelsErrorRef.current = message;
      setModelsLoaded(true);
      setModelsError(message);
    } finally {
      if (modelsAbortRef.current === controller) {
        modelsAbortRef.current = null;
      }
      modelsLoadingRef.current = false;
    }
  }, [rememberModel]);

  const refreshConversations = useCallback(async () => {
    conversationsAbortRef.current?.abort();

    const controller = new AbortController();
    conversationsAbortRef.current = controller;

    setConversationsLoading(true);
    setConversationsError(null);

    try {
      const items = await fetchConversationsList(50, controller.signal);

      if (!mountedRef.current || controller.signal.aborted) return;

      setConversations(items);
    } catch (error) {
      if (
        !mountedRef.current ||
        controller.signal.aborted ||
        isAbortError(error)
      ) {
        return;
      }

      setConversationsError(chatErrorMessage(error));
    } finally {
      if (conversationsAbortRef.current === controller) {
        conversationsAbortRef.current = null;

        if (mountedRef.current) {
          setConversationsLoading(false);
        }
      }
    }
  }, []);

  const loadHistory = useCallback(
    async (targetId: string) => {
      historyAbortRef.current?.abort();

      const controller = new AbortController();
      historyAbortRef.current = controller;

      setHydrating(true);
      setHistoryError(null);

      try {
        const history = await fetchChatHistory(targetId, controller.signal);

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
          void refreshConversations();
          return;
        }

        setHistoryError(chatErrorMessage(error));
      } finally {
        if (
          historyAbortRef.current === controller &&
          mountedRef.current &&
          !controller.signal.aborted
        ) {
          setHydrating(false);
        }
      }
    },
    [refreshConversations, rememberConversation],
  );

  const ensureHydrated = useCallback(() => {
    if (
      (!modelsLoadedRef.current || modelsErrorRef.current) &&
      !modelsLoadingRef.current
    ) {
      void loadModels();
    }

    hydratedRef.current = true;
    setHydrating(false);
  }, [loadModels]);

  useEffect(() => {
    mountedRef.current = true;

    if (autoHydrate) {
      ensureHydrated();
    }

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      historyAbortRef.current?.abort();
      modelsAbortRef.current?.abort();
      conversationsAbortRef.current?.abort();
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
        message: `Message is longer than ${CHAT_MAX_INPUT_CHARS} characters. Shorten the text.`,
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
    setFallbackNotice(null);
    setActiveTool(null);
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
          model: selectedModelRef.current ?? undefined,
        },
        {
          onMeta: ({ conversationId: id, userMessage }) => {
            if (!isActive()) return;

            rememberConversation(id);
            setStatus("streaming");
            setMessages((previous) =>
              applyMeta(previous, localUserId, userMessage),
            );
            void refreshConversations();
          },
          onModel: ({ model, fallback }) => {
            if (!isActive()) return;

            const previous = activeModelRef.current;
            rememberModel(model);

            if (fallback) {
              setFallbackNotice(
                previous && previous.key !== model.key
                  ? `${previous.label} unavailable — switched to ${model.label}.`
                  : `Switched to ${model.label}.`,
              );
            } else {
              setFallbackNotice(null);
            }
          },
          onDelta: (chunk) => {
            if (!isActive()) return;

            receivedDeltaRef.current = true;
            setStatus("streaming");
            setMessages((previous) =>
              applyDelta(previous, assistantId, chunk),
            );
          },
          onTool: ({ name, status: toolStatus }) => {
            if (!isActive()) return;

            if (toolStatus === "start") {
              setActiveTool(name);
              setStatus("streaming");
              return;
            }

            setActiveTool((current) => (current === name ? null : current));
          },
          onDone: (assistantMessage) => {
            if (!isActive()) return;

            assistantIdRef.current = null;
            setActiveTool(null);
            setStatus("idle");
            setMessages((previous) =>
              applyDone(previous, assistantId, assistantMessage),
            );
            setFailedSend(null);
            setChatError(null);
            void refreshConversations();
          },
        },
        controller.signal,
      );
    } catch (error) {
      if (!mountedRef.current || abortRef.current !== controller) return;

      if (isAbortError(error) || controller.signal.aborted) {
        assistantIdRef.current = null;
        setActiveTool(null);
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
      setActiveTool(null);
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
    setActiveTool(null);
    setStatus("idle");

    if (!assistantId || !localUserId) return;

    setMessages((previous) =>
      applyInterrupted(previous, assistantId, localUserId),
    );
  }

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    historyAbortRef.current?.abort();
    historyAbortRef.current = null;
    assistantIdRef.current = null;

    setMessages([]);
    setActiveTool(null);
    setStatus("idle");
    setChatError(null);
    setHistoryError(null);
    setFailedSend(null);
    setCooldownUntil(null);
    setFallbackNotice(null);
    setHydrating(false);
    rememberConversation(null);

    hydratedRef.current = true;
  }, [rememberConversation]);

  const openConversation = useCallback(
    (targetId: string) => {
      if (targetId === conversationIdRef.current) return;

      abortRef.current?.abort();
      abortRef.current = null;
      historyAbortRef.current?.abort();
      historyAbortRef.current = null;
      assistantIdRef.current = null;

      setActiveTool(null);
      setStatus("idle");
      setChatError(null);
      setHistoryError(null);
      setFailedSend(null);
      setCooldownUntil(null);
      setFallbackNotice(null);
      setHydrating(true);
      setMessages([]);
      rememberConversation(targetId);
      void loadHistory(targetId);
    },
    [loadHistory, rememberConversation],
  );

  function retryHistory(): void {
    const current = conversationIdRef.current;

    if (!current) {
      setHistoryError(null);
      setHydrating(false);
      return;
    }

    void loadHistory(current);
  }

  function dismissHistoryError(): void {
    setHistoryError(null);
  }

  function dismissError(): void {
    setChatError(null);
    setFailedSend(null);
    setCooldownUntil(null);
    setActiveTool(null);
    setStatus((previous) => (previous === "error" ? "idle" : previous));
  }

  function selectModel(modelKey: string): void {
    if (status === "sending" || status === "streaming") return;

    const model = modelsRef.current.find((item) => item.key === modelKey);
    if (!model) return;

    rememberModel(model);
    setFallbackNotice(null);
  }

  function retryModels(): void {
    if (modelsLoadingRef.current) return;

    modelsErrorRef.current = null;
    setModelsError(null);
    void loadModels();
  }

  return {
    messages,
    status,
    activeTool,
    hydrating,
    conversationId,
    error: chatError,
    historyError,
    isBusy,
    cooldownSeconds,
    models,
    modelsLoaded,
    modelsError,
    selectedModel,
    activeModel,
    fallbackNotice,
    conversations,
    conversationsLoading,
    conversationsError,
    refreshConversations,
    openConversation,
    ensureHydrated,
    send,
    retry,
    stop,
    newChat,
    retryHistory,
    dismissHistoryError,
    dismissError,
    selectModel,
    retryModels,
  };
}
