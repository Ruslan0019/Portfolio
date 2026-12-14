"use client";

import { FiCpu, FiMaximize2, FiPlus, FiX } from "react-icons/fi";
import type { ChatStatusView } from "./chatStatus";

interface ChatHeaderProps {
  variant: "page" | "widget";
  status: ChatStatusView;
  conversationId: string | null;
  onNewChat: () => void;
  onClose?: () => void;
  onExpand?: () => void;
}

export default function ChatHeader({
  variant,
  status,
  conversationId,
  onNewChat,
  onClose,
  onExpand,
}: ChatHeaderProps) {
  const isWidget = variant === "widget";

  return (
    <header
      className={`flex items-center justify-between gap-2 border-b border-border/80 bg-black/10 ${
        isWidget ? "px-3 py-2.5" : "gap-3 px-3 py-3 md:px-5"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          aria-hidden
          className={`relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-300 via-teal-400 to-cyan-500 text-darkGray shadow-lg shadow-emerald-500/20 ${
            isWidget ? "h-9 w-9" : "h-11 w-11"
          }`}
        >
          <FiCpu size={isWidget ? 17 : 21} />
        </div>

        <div className="min-w-0">
          <h2
            className={`truncate font-semibold not-italic text-text ${
              isWidget ? "text-sm" : "text-base"
            }`}
          >
            AI Assistant
          </h2>
          <p
            className={`flex items-center gap-1.5 truncate text-textIcon/80 ${
              isWidget ? "text-[11px]" : "text-xs"
            }`}
            title={conversationId ? `Беседа ${conversationId}` : undefined}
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
            aria-label="Открыть чат на весь экран"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-white/[0.03] text-textIcon transition-colors hover:border-emerald-300/40 hover:bg-emerald-300/10 hover:text-emerald-200"
          >
            <FiMaximize2 size={15} aria-hidden />
          </button>
        )}

        <button
          type="button"
          onClick={onNewChat}
          aria-label="Новый чат"
          className={`flex shrink-0 items-center justify-center rounded-xl border border-border bg-white/[0.03] font-medium text-textIcon transition-colors hover:border-emerald-300/40 hover:bg-emerald-300/10 hover:text-emerald-200 ${
            isWidget
              ? "h-9 w-9"
              : "gap-1.5 px-3 py-2 text-xs md:text-sm"
          }`}
        >
          <FiPlus size={15} aria-hidden />
          {!isWidget && <span className="hidden sm:inline">Новый чат</span>}
        </button>

        {isWidget && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть чат"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-white/[0.03] text-textIcon transition-colors hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-200"
          >
            <FiX size={16} aria-hidden />
          </button>
        )}
      </div>
    </header>
  );
}
