"use client";

import { CHAT_MAX_INPUT_CHARS, formatDuration } from "@/lib/ai-chat";
import type { ChatSession } from "../model/chatTypes";
import ChatAlert from "./ChatAlert";
import ChatComposer from "./ChatComposer";
import ChatHeader from "./ChatHeader";
import ChatLog from "./ChatLog";
import ChatModelBar from "./ChatModelBar";
import { getChatStatusView } from "./chatStatus";

interface ChatPanelProps {
  session: ChatSession;
  variant?: "page" | "widget";
  onClose?: () => void;
  onExpand?: () => void;
}

/**
 * Pure chat view: receives the session as a prop and knows nothing about the
 * network. Shared by the `/chat` page and the floating widget.
 */
export default function ChatPanel({
  session,
  variant = "page",
  onClose,
  onExpand,
}: ChatPanelProps) {
  const isWidget = variant === "widget";
  const modelsUnavailable =
    session.modelsLoaded &&
    session.models.length === 0 &&
    !session.modelsError;
  const statusView = getChatStatusView({
    hydrating: session.hydrating,
    status: session.status,
    activeTool: session.activeTool,
    errorRetryable: session.error?.retryable ?? false,
    modelLabel: session.activeModel?.label ?? null,
    modelsUnavailable,
  });

  return (
    <section
      aria-label="AI chat"
      className={
        isWidget
          ? "flex h-full min-h-0 flex-col overflow-hidden bg-surface"
          : "flex h-[calc(100dvh-240px)] min-h-[540px] max-h-[900px] flex-col overflow-hidden rounded-2xl border border-line bg-surface/70 shadow-2xl shadow-black/30 md:h-[calc(100dvh-320px)] md:min-h-[600px]"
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

      <ChatModelBar
        models={session.models}
        modelsLoaded={session.modelsLoaded}
        modelsError={session.modelsError}
        selectedModel={session.selectedModel}
        activeModel={session.activeModel}
        fallbackNotice={session.fallbackNotice}
        disabled={session.isBusy || session.hydrating}
        compact={isWidget}
        onSelect={session.selectModel}
        onRetryModels={session.retryModels}
      />

      <ChatLog
        messages={session.messages}
        hydrating={session.hydrating}
        isBusy={session.isBusy}
        activeTool={session.activeTool}
        compact={isWidget}
        suggestionsDisabled={session.isBusy || session.cooldownSeconds > 0}
        onSelectSuggestion={session.send}
      />

      <div
        className={`border-t border-line/70 bg-ink/20 ${
          isWidget ? "p-3" : "p-3 md:p-4"
        }`}
      >
        {session.error && (
          <ChatAlert
            message={session.error.message}
            actionLabel={
              session.error.retryable
                ? session.cooldownSeconds > 0
                  ? `Retry in ${formatDuration(session.cooldownSeconds)}`
                  : "Retry"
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
            actionLabel="Refresh"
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
          className={`mt-2 text-center leading-relaxed text-muted/50 ${
            isWidget ? "text-[10px]" : "text-[11px]"
          }`}
        >
          {isWidget
            ? "AI can make mistakes."
            : "AI can make mistakes — verify important information."}
        </p>
      </div>
    </section>
  );
}
