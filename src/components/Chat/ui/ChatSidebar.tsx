"use client";

import {
  FiAlertTriangle,
  FiMessageSquare,
  FiPlus,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";
import type { ConversationItem } from "@/lib/ai-chat";

interface ChatSidebarProps {
  conversations: ConversationItem[];
  activeId: string | null;
  loading: boolean;
  error: string | null;
  onSelect: (conversationId: string) => void;
  onNewChat: () => void;
  onRefresh: () => void;
  onClose: () => void;
}

/**
 * Conversation history shown next to the chat on the `/chat` page.
 * The floating widget keeps its compact layout and does not render it.
 */
export default function ChatSidebar({
  conversations,
  activeId,
  loading,
  error,
  onSelect,
  onNewChat,
  onRefresh,
  onClose,
}: ChatSidebarProps) {
  const showInitialSkeleton = loading && conversations.length === 0;

  return (
    <aside
      aria-label="Conversation history"
      className="flex h-full min-h-0 w-full flex-col bg-ink/25"
    >
      <div className="border-b border-line/70 p-3">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-xs font-medium text-accent transition-colors hover:bg-accent/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <FiPlus size={15} aria-hidden />
          New chat
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 px-3 pb-1.5 pt-3">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted/70">
          Recent chats
        </h3>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh conversations"
            title="Refresh conversations"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted/70 transition-colors hover:bg-surfaceRaised hover:text-accent"
          >
            <FiRefreshCw
              size={13}
              aria-hidden
              className={loading ? "animate-spin" : undefined}
            />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat history"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted/70 transition-colors hover:bg-surfaceRaised hover:text-accent md:hidden"
          >
            <FiX size={15} aria-hidden />
          </button>
        </div>
      </div>

      <div className="chat-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {error && (
          <div
            role="alert"
            className="m-1 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-100"
          >
            <p className="flex items-start gap-2">
              <FiAlertTriangle
                size={14}
                aria-hidden
                className="mt-0.5 shrink-0 text-amber-300"
              />
              <span className="min-w-0 flex-1">{error}</span>
            </p>
            <button
              type="button"
              onClick={onRefresh}
              className="mt-2 rounded-lg border border-amber-300/40 px-2.5 py-1 text-[11px] font-medium text-amber-100 transition-colors hover:bg-amber-300/10"
            >
              Try again
            </button>
          </div>
        )}

        {showInitialSkeleton ? (
          <div className="flex flex-col gap-2 p-1" aria-hidden>
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-xl bg-line/30"
              />
            ))}
            <span className="sr-only">Loading conversations…</span>
          </div>
        ) : conversations.length === 0 ? (
          !error && (
            <p className="px-2 py-6 text-center text-xs leading-relaxed text-muted/60">
              No conversations yet. Start a new chat and it will appear here.
            </p>
          )
        ) : (
          <ul className="flex flex-col gap-1">
            {conversations.map((conversation) => {
              const isActive = conversation.id === activeId;

              return (
                <li key={conversation.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(conversation.id)}
                    aria-current={isActive ? "true" : undefined}
                    title={conversation.title}
                    className={`group flex w-full items-start gap-2.5 rounded-xl border px-2.5 py-2.5 text-left transition-colors ${
                      isActive
                        ? "border-accent/40 bg-accent/10"
                        : "border-transparent hover:border-line hover:bg-surfaceRaised/60"
                    }`}
                  >
                    <FiMessageSquare
                      size={14}
                      aria-hidden
                      className={`mt-0.5 shrink-0 ${
                        isActive
                          ? "text-accent"
                          : "text-muted/50 group-hover:text-muted"
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-sm font-medium ${
                          isActive ? "text-text" : "text-text/90"
                        }`}
                      >
                        {conversation.title || "New chat"}
                      </span>
                      {conversation.preview && (
                        <span className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-muted/70">
                          {conversation.preview}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
