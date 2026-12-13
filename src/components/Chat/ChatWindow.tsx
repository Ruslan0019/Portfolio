"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiChevronDown, FiCpu, FiPlus } from "react-icons/fi";
import ChatAlert from "@/components/Chat/ChatAlert";
import ChatComposer from "@/components/Chat/ChatComposer";
import ChatEmptyState from "@/components/Chat/ChatEmptyState";
import ChatMessageBubble from "@/components/Chat/ChatMessageBubble";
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

type ChatStatus = "idle" | "sending" | "streaming" | "error";

interface ChatErrorState {
  code: string;
  message: string;
  retryable: boolean;
}

interface FailedSend {
  message: string;
  clientMessageId: string;
  assistantId: string;
}

function HistorySkeleton() {
  return (
    <div className="flex flex-col gap-5 py-2" aria-hidden>
      <div className="h-16 w-3/5 animate-pulse rounded-2xl bg-white/5" />
      <div className="ml-auto h-12 w-2/5 animate-pulse rounded-2xl bg-white/5" />
      <div className="h-24 w-4/5 animate-pulse rounded-2xl bg-white/5" />
      <span className="sr-only">Загружаю историю беседы…</span>
    </div>
  );
}

export default function ChatWindow() {
  const [messages, setMessages] = useState<ChatUiMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [hydrating, setHydrating] = useState(true);
  const [chatError, setChatError] = useState<ChatErrorState | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [failedSend, setFailedSend] = useState<FailedSend | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [atBottom, setAtBottom] = useState(true);

  const mountedRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  const historyAbortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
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
        nearBottomRef.current = true;
        setAtBottom(true);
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

  useEffect(() => {
    mountedRef.current = true;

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

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      historyAbortRef.current?.abort();
    };
  }, [loadHistory]);

  useEffect(() => {
    if (!nearBottomRef.current || messages.length === 0) return;

    const frame = requestAnimationFrame(() => {
      const element = scrollRef.current;
      if (element) element.scrollTop = element.scrollHeight;
    });

    return () => cancelAnimationFrame(frame);
  }, [messages]);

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

  function handleScroll(): void {
    const element = scrollRef.current;
    if (!element) return;

    const distance =
      element.scrollHeight - element.scrollTop - element.clientHeight;
    const near = distance < 100;

    nearBottomRef.current = near;
    setAtBottom(near);
  }

  function scrollToBottom(smooth = false): void {
    const element = scrollRef.current;
    if (!element) return;

    nearBottomRef.current = true;
    setAtBottom(true);
    element.scrollTo({
      top: element.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }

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

    const clientMessageId =
      retry?.clientMessageId ?? createClientMessageId();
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

    setMessages((previous) => {
      const base = isRetry
        ? previous
        : [
            ...previous,
            {
              id: localUserId,
              role: "user" as const,
              content: text,
              complete: true,
              createdAt: new Date().toISOString(),
              pending: true,
            },
          ];

      return [
        ...base.filter((message) => message.id !== assistantId),
        {
          id: assistantId,
          role: "assistant" as const,
          content: "",
          complete: false,
          createdAt: new Date().toISOString(),
          streaming: true,
        },
      ];
    });

    nearBottomRef.current = true;
    setAtBottom(true);
    requestAnimationFrame(() => scrollToBottom());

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
            setMessages((previous) => {
              if (previous.some((message) => message.id === userMessage.id)) {
                return previous;
              }

              return previous.map((message) =>
                message.id === localUserId ? { ...userMessage } : message,
              );
            });
          },
          onDelta: (chunk) => {
            if (!isActive()) return;

            receivedDeltaRef.current = true;
            setStatus("streaming");
            setMessages((previous) =>
              previous.map((message) =>
                message.id === assistantId
                  ? {
                      ...message,
                      content: message.content + chunk,
                      streaming: true,
                      pending: false,
                    }
                  : message,
              ),
            );
          },
          onDone: (assistantMessage) => {
            if (!isActive()) return;

            assistantIdRef.current = null;
            setStatus("idle");
            setMessages((previous) => {
              const withoutPlaceholder = previous.filter(
                (message) => message.id !== assistantId,
              );

              if (!assistantMessage) {
                const partial = previous.find(
                  (message) => message.id === assistantId,
                );

                if (!partial?.content) return withoutPlaceholder;

                return previous.flatMap((message) =>
                  message.id === assistantId
                    ? [
                        {
                          ...message,
                          streaming: false,
                          complete: false,
                          pending: false,
                        },
                      ]
                    : [message],
                );
              }

              if (
                withoutPlaceholder.some(
                  (message) => message.id === assistantMessage.id,
                )
              ) {
                return withoutPlaceholder;
              }

              return [...withoutPlaceholder, assistantMessage];
            });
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
          previous.flatMap((message) => {
            if (message.id !== assistantId) return [message];
            if (!message.content) return [];

            return [
              {
                ...message,
                streaming: false,
                complete: false,
                pending: false,
              },
            ];
          }),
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

      setMessages((previous) => {
        const next = hasPartial
          ? previous.map((message) =>
              message.id === assistantId
                ? {
                    ...message,
                    streaming: false,
                    complete: false,
                    pending: false,
                  }
                : message,
            )
          : previous.filter((message) => message.id !== assistantId);

        return next.map((message) =>
          message.id === localUserId
            ? { ...message, pending: false }
            : message,
        );
      });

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
        apiError.retryable ? { message: text, clientMessageId, assistantId } : null,
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }

  function handleSend(text: string): void {
    const trimmed = text.trim();

    if (!trimmed || hydrating || isBusy) return;
    if (cooldownUntil !== null && Date.now() < cooldownUntil) return;

    setInput("");
    void runSend(trimmed);
  }

  function handleRetry(): void {
    if (!failedSend || cooldownSeconds > 0) return;

    void runSend(failedSend.message, failedSend);
  }

  function handleStop(): void {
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

    if (!assistantId) return;

    setMessages((previous) =>
      previous.flatMap((message) => {
        if (message.id === localUserId) {
          return [{ ...message, pending: false }];
        }

        if (message.id !== assistantId) return [message];
        if (!message.content) return [];

        return [
          {
            ...message,
            streaming: false,
            complete: false,
            pending: false,
          },
        ];
      }),
    );
  }

  function handleNewChat(): void {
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

    nearBottomRef.current = true;
    setAtBottom(true);
  }

  function handleRetryHistory(): void {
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

  const statusLabel = hydrating
    ? "Загружаю историю…"
    : status === "sending"
      ? "Отправляю сообщение…"
      : status === "streaming"
        ? "Печатает…"
        : status === "error"
          ? chatError?.retryable
            ? "Ошибка — можно повторить"
            : "Ошибка"
          : "Онлайн";

  const statusDotClass = hydrating
    ? "bg-textIcon/60 animate-pulse"
    : isBusy
      ? "bg-amber-300 animate-pulse"
      : status === "error"
        ? "bg-red-400"
        : "bg-emerald-400";

  return (
    <section className="flex h-[calc(100dvh-220px)] min-h-[560px] max-h-[900px] flex-col overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-[#2B322F] via-[#262C2A] to-[#202523] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9)] md:h-[calc(100dvh-320px)] md:min-h-[600px]">
      <header className="flex items-center justify-between gap-3 border-b border-border/80 bg-black/10 px-3 py-3 md:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-300 via-teal-400 to-cyan-500 text-darkGray shadow-lg shadow-emerald-500/20"
          >
            <FiCpu size={21} />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold not-italic text-text">
              AI Assistant
            </h2>
            <p
              className="flex items-center gap-1.5 truncate text-xs text-textIcon/80"
              title={conversationId ? `Беседа ${conversationId}` : undefined}
            >
              <span
                aria-hidden
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDotClass}`}
              />
              {statusLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          aria-label="Новый чат"
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-white/[0.03] px-3 py-2 text-xs font-medium text-textIcon transition-colors hover:border-emerald-300/40 hover:bg-emerald-300/10 hover:text-emerald-200 md:text-sm"
        >
          <FiPlus size={15} aria-hidden />
          <span className="hidden sm:inline">Новый чат</span>
        </button>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          role="log"
          aria-live="polite"
          aria-busy={isBusy}
          className="chat-scroll min-h-0 flex-1 overflow-y-auto px-3 py-5 md:px-5"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 0%, rgba(52,211,153,0.07), transparent 42%), radial-gradient(circle at 90% 100%, rgba(56,189,248,0.06), transparent 45%)",
          }}
        >
          <div
            className={`mx-auto flex w-full max-w-3xl flex-col gap-5 ${
              messages.length === 0 && !hydrating ? "min-h-full" : ""
            }`}
          >
            {hydrating ? (
              <HistorySkeleton />
            ) : messages.length === 0 ? (
              <ChatEmptyState
                onSelect={handleSend}
                disabled={isBusy || cooldownSeconds > 0}
              />
            ) : (
              messages.map((message) => (
                <ChatMessageBubble key={message.id} message={message} />
              ))
            )}
          </div>
        </div>

        {!atBottom && messages.length > 0 && (
          <button
            type="button"
            onClick={() => scrollToBottom(true)}
            aria-label="Прокрутить к последнему сообщению"
            className="absolute bottom-3 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-[#2F3634] text-textIcon shadow-lg transition-colors hover:border-emerald-300/40 hover:text-emerald-200"
          >
            <FiChevronDown size={17} />
          </button>
        )}
      </div>

      <div className="border-t border-border/80 bg-black/15 p-3 md:p-4">
        {chatError && (
          <ChatAlert
            message={chatError.message}
            actionLabel={
              chatError.retryable
                ? cooldownSeconds > 0
                  ? `Через ${cooldownSeconds} с`
                  : "Повторить"
                : undefined
            }
            actionDisabled={cooldownSeconds > 0}
            onAction={chatError.retryable ? handleRetry : undefined}
            onDismiss={() => {
              setChatError(null);
              setFailedSend(null);
              setCooldownUntil(null);
              setStatus((previous) =>
                previous === "error" ? "idle" : previous,
              );
            }}
          />
        )}

        {historyError && (
          <ChatAlert
            message={historyError}
            actionLabel="Обновить"
            onAction={handleRetryHistory}
            onDismiss={() => setHistoryError(null)}
          />
        )}

        <ChatComposer
          value={input}
          onChange={setInput}
          onSubmit={() => handleSend(input)}
          onStop={handleStop}
          disabled={isBusy || hydrating}
          isBusy={isBusy}
          maxLength={CHAT_MAX_INPUT_CHARS}
          cooldownSeconds={cooldownSeconds}
        />

        <p className="mt-2 text-center text-[11px] leading-relaxed text-textIcon/40">
          AI может ошибаться — проверяйте важную информацию. Ключ Gemini
          остаётся только на сервере.
        </p>
      </div>
    </section>
  );
}
