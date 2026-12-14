"use client";

import { CHAT_MAX_INPUT_CHARS } from "@/lib/ai-chat";
import type { ChatSession } from "../model/chatTypes";
import ChatAlert from "./ChatAlert";
import ChatComposer from "./ChatComposer";
import ChatHeader from "./ChatHeader";
import ChatLog from "./ChatLog";
import { getChatStatusView } from "./chatStatus";

interface ChatPanelProps {
  session: ChatSession;
  variant?: "page" | "widget";
  onClose?: () => void;
  onExpand?: () => void;
}

/**
 * Чистое представление чата: получает сессию пропсом и ничего не знает про
 * сеть. Используется страницей `/chat` и плавающим виджетом.
 */
export default function ChatPanel({
  session,
  variant = "page",
  onClose,
  onExpand,
}: ChatPanelProps) {
  const isWidget = variant === "widget";
  const statusView = getChatStatusView({
    hydrating: session.hydrating,
    status: session.status,
    errorRetryable: session.error?.retryable ?? false,
  });

  return (
    <section
      aria-label="AI-чат"
      className={
        isWidget
          ? "flex h-full min-h-0 flex-col overflow-hidden bg-gradient-to-b from-[#2B322F] via-[#262C2A] to-[#202523]"
          : "flex h-[calc(100dvh-220px)] min-h-[560px] max-h-[900px] flex-col overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-[#2B322F] via-[#262C2A] to-[#202523] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9)] md:h-[calc(100dvh-320px)] md:min-h-[600px]"
      }
    >
      <ChatHeader
        variant={variant}
        status={statusView}
        conversationId={session.conversationId}
        onNewChat={session.newChat}
        onClose={onClose}
        onExpand={onExpand}
      />

      <ChatLog
        messages={session.messages}
        hydrating={session.hydrating}
        isBusy={session.isBusy}
        compact={isWidget}
        suggestionsDisabled={session.isBusy || session.cooldownSeconds > 0}
        onSelectSuggestion={session.send}
      />

      <div
        className={`border-t border-border/80 bg-black/15 ${
          isWidget ? "p-3" : "p-3 md:p-4"
        }`}
      >
        {session.error && (
          <ChatAlert
            message={session.error.message}
            actionLabel={
              session.error.retryable
                ? session.cooldownSeconds > 0
                  ? `Через ${session.cooldownSeconds} с`
                  : "Повторить"
                : undefined
            }
            actionDisabled={session.cooldownSeconds > 0}
            onAction={session.error.retryable ? session.retry : undefined}
            onDismiss={session.dismissError}
          />
        )}

        {session.historyError && (
          <ChatAlert
            message={session.historyError}
            actionLabel="Обновить"
            onAction={session.retryHistory}
            onDismiss={session.dismissHistoryError}
          />
        )}

        <ChatComposer
          onSend={session.send}
          onStop={session.stop}
          disabled={session.isBusy || session.hydrating}
          isBusy={session.isBusy}
          maxLength={CHAT_MAX_INPUT_CHARS}
          cooldownSeconds={session.cooldownSeconds}
          compact={isWidget}
        />

        <p
          className={`mt-2 text-center leading-relaxed text-textIcon/40 ${
            isWidget ? "text-[10px]" : "text-[11px]"
          }`}
        >
          {isWidget
            ? "AI может ошибаться. Ключ Gemini остаётся на сервере."
            : "AI может ошибаться — проверяйте важную информацию. Ключ Gemini остаётся только на сервере."}
        </p>
      </div>
    </section>
  );
}
