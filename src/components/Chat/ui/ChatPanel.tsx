"use client";

import type { ReactNode } from "react";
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
  /** Conversation sidebar rendered on the `/chat` page (not in the widget). */
  sidebar?: ReactNode;
  sidebarOpen?: boolean;
  onOpenSidebar?: () => void;
  onCloseSidebar?: () => void;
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
  sidebar,
  sidebarOpen = false,
  onOpenSidebar,
  onCloseSidebar,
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
          ? "relative flex h-full min-h-0 overflow-hidden bg-surface"
          : "relative flex h-[calc(100dvh-240px)] min-h-[540px] max-h-[900px] overflow-hidden rounded-2xl border border-line bg-surface/70 shadow-2xl shadow-black/30 md:h-[calc(100dvh-320px)] md:min-h-[600px]"
      }
    >
      {sidebar ? (
        <>
          {sidebarOpen && (
            <button
              type="button"
              aria-label="Close chat history"
              onClick={onCloseSidebar}
              className="absolute inset-0 z-10 bg-black/50 md:hidden"
            />
          )}

          <div
            className={`absolute inset-y-0 left-0 z-20 w-[min(85%,320px)] max-w-full shrink-0 border-r border-line bg-surface shadow-2xl md:static md:z-auto md:flex md:w-64 md:shadow-none lg:w-72 ${
              sidebarOpen ? "flex" : "hidden"
            }`}
          >
            {sidebar}
          </div>
        </>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ChatHeader
          variant={variant}
          status={statusView}
          conversationId={session.conversationId}
          onNewChat={session.newChat}
          onToggleSidebar={sidebar ? onOpenSidebar : undefined}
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
      </div>
    </section>
  );
}
