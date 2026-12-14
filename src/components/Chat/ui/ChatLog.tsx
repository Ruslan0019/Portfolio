"use client";

import { useEffect } from "react";
import { FiChevronDown } from "react-icons/fi";
import type { ChatUiMessage } from "@/types/ai";
import ChatEmptyState from "./ChatEmptyState";
import ChatHistorySkeleton from "./ChatHistorySkeleton";
import ChatMessageBubble from "./ChatMessageBubble";
import { useAutoScroll } from "./useAutoScroll";

interface ChatLogProps {
  messages: ChatUiMessage[];
  hydrating: boolean;
  isBusy: boolean;
  compact: boolean;
  suggestionsDisabled: boolean;
  onSelectSuggestion: (prompt: string) => void;
}

export default function ChatLog({
  messages,
  hydrating,
  isBusy,
  compact,
  suggestionsDisabled,
  onSelectSuggestion,
}: ChatLogProps) {
  const { scrollRef, atBottom, handleScroll, scrollToBottom } =
    useAutoScroll(messages);

  const lastMessage = messages[messages.length - 1];
  const lastUserId = lastMessage?.role === "user" ? lastMessage.id : null;

  // Новое сообщение пользователя всегда прокручиваем вниз, даже если он читал
  // историю: это его собственное действие.
  useEffect(() => {
    if (lastUserId) scrollToBottom();
  }, [lastUserId, scrollToBottom]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-busy={isBusy}
        className={`chat-scroll min-h-0 flex-1 overflow-y-auto ${
          compact ? "px-3 py-4" : "px-3 py-5 md:px-5"
        }`}
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 0%, rgba(52,211,153,0.07), transparent 42%), radial-gradient(circle at 90% 100%, rgba(56,189,248,0.06), transparent 45%)",
        }}
      >
        <div
          className={`mx-auto flex w-full max-w-3xl flex-col ${
            compact ? "gap-4" : "gap-5"
          } ${messages.length === 0 && !hydrating ? "min-h-full" : ""}`}
        >
          {hydrating ? (
            <ChatHistorySkeleton />
          ) : messages.length === 0 ? (
            <ChatEmptyState
              compact={compact}
              onSelect={onSelectSuggestion}
              disabled={suggestionsDisabled}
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
  );
}
