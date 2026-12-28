"use client";

import { FiCpu, FiMaximize2, FiMenu, FiPlus, FiX } from "react-icons/fi";
import type { ChatStatusView } from "./chatStatus";

interface ChatHeaderProps {
  variant: "page" | "widget";
  status: ChatStatusView;
  conversationId: string | null;
  onNewChat: () => void;
  /** Mobile only: opens the conversation history drawer on the `/chat` page. */
  onToggleSidebar?: () => void;
  onClose?: () => void;
  onExpand?: () => void;
}

export default function ChatHeader({
  variant,
  status,
  conversationId,
  onNewChat,
  onToggleSidebar,
  onClose,
  onExpand,
}: ChatHeaderProps) {
  const isWidget = variant === "widget";

  return (
    <header
      className={`flex items-center justify-between gap-2 border-b border-line/70 bg-ink/30 ${
        isWidget ? "px-3 py-2.5" : "gap-3 px-3 py-3 md:px-5"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Open chat history"
            title="Chat history"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-ink/40 text-muted transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent md:hidden"
          >
            <FiMenu size={16} aria-hidden />
          </button>
        )}

        <div
          aria-hidden
          className={`relative flex shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent ${
            isWidget ? "h-9 w-9" : "h-11 w-11"
          }`}
        >
          <FiCpu size={isWidget ? 17 : 21} />
        </div>

        <div className="min-w-0">
          <h2
            className={`truncate font-display leading-tight text-text ${
              isWidget ? "text-base" : "text-lg"
            }`}
          >
            AI Assistant
          </h2>
          <p
            className={`flex items-center gap-1.5 truncate text-muted ${
              isWidget ? "text-[11px]" : "text-xs"
            }`}
            title={conversationId ? `Conversation ${conversationId}` : undefined}
          >
            <span
              aria-hidden
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dotClass}`}
            />
            {status.label}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isWidget && onExpand && (
          <button
            type="button"
            onClick={onExpand}
            aria-label="Open chat on the full page"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-ink/40 text-muted transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent"
          >
            <FiMaximize2 size={15} aria-hidden />
          </button>
        )}

        <button
          type="button"
          onClick={onNewChat}
          aria-label="New chat"
          className={`flex shrink-0 items-center justify-center rounded-xl border border-line bg-ink/40 font-medium text-muted transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent ${
            isWidget
              ? "h-9 w-9"
              : "gap-1.5 px-3 py-2 text-xs md:text-sm"
          }`}
        >
          <FiPlus size={15} aria-hidden />
          {!isWidget && <span className="hidden sm:inline">New chat</span>}
        </button>

        {isWidget && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-ink/40 text-muted transition-colors hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-200"
          >
            <FiX size={16} aria-hidden />
          </button>
        )}
      </div>
    </header>
  );
}
