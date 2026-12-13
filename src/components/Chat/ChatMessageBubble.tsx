"use client";

import { useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiCheck,
  FiCopy,
  FiCpu,
} from "react-icons/fi";
import type { ChatUiMessage } from "@/types/ai";

interface ChatMessageBubbleProps {
  message: ChatUiMessage;
}

const timeFormatter = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit",
  minute: "2-digit",
});

function formatTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : timeFormatter.format(date);
}

function TypingDots() {
  return (
    <span
      className="flex h-6 items-center gap-1"
      aria-label="AI печатает"
      role="status"
    >
      <span className="h-2 w-2 animate-bounce rounded-full bg-textIcon/80 [animation-delay:-0.3s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-textIcon/60 [animation-delay:-0.15s]" />
      <span className="h-2 w-2 animate-bounce rounded-full bg-textIcon/40" />
    </span>
  );
}

export default function ChatMessageBubble({
  message,
}: ChatMessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const isUser = message.role === "user";

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function copyMessage(): Promise<void> {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Копирование недоступно (нет разрешения / http) — молча игнорируем.
    }
  }

  const showTyping = Boolean(message.streaming) && !message.content;
  const showIncomplete =
    message.role === "assistant" &&
    !message.complete &&
    !message.streaming;

  return (
    <article
      className={`flex gap-2.5 md:gap-3 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {!isUser && (
        <div
          aria-hidden
          className="mt-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-300 to-cyan-500 text-darkGray shadow-lg shadow-emerald-500/10"
        >
          <FiCpu size={16} />
        </div>
      )}

      <div
        className={`flex min-w-0 max-w-[86%] flex-col md:max-w-[78%] ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div className="mb-1 flex items-center gap-2 px-1 text-[11px] uppercase tracking-wide text-textIcon/55">
          <span>{isUser ? "Вы" : "AI"}</span>
          <span className="tabular-nums normal-case tracking-normal">
            {formatTime(message.createdAt)}
          </span>
          {message.pending && (
            <span className="normal-case tracking-normal text-textIcon/40">
              отправка…
            </span>
          )}
        </div>

        <div
          className={`relative w-fit max-w-full rounded-2xl px-4 py-3 text-[15px] leading-7 shadow-sm ${
            isUser
              ? "rounded-br-md bg-text text-darkGray"
              : "rounded-bl-md border border-border bg-[#2F3634] text-text"
          } ${message.pending ? "opacity-75" : ""}`}
        >
          {showTyping ? (
            <TypingDots />
          ) : (
            <p className="whitespace-pre-wrap break-words">
              {message.content}
              {message.streaming && message.content && (
                <span
                  aria-hidden
                  className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-current align-middle opacity-70"
                />
              )}
            </p>
          )}

          {showIncomplete && (
            <div className="mt-2 flex items-center gap-1.5 border-t border-amber-400/20 pt-2 text-xs text-amber-300/90">
              <FiAlertCircle size={13} aria-hidden />
              Ответ неполный — его можно запросить заново
            </div>
          )}
        </div>

        {!isUser && message.content && !message.streaming && (
          <button
            type="button"
            onClick={() => void copyMessage()}
            aria-label={copied ? "Скопировано" : "Скопировать ответ"}
            className="mt-1 flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-textIcon/45 transition-colors hover:bg-white/5 hover:text-textIcon"
          >
            {copied ? (
              <>
                <FiCheck size={12} aria-hidden /> Скопировано
              </>
            ) : (
              <>
                <FiCopy size={12} aria-hidden /> Копировать
              </>
            )}
          </button>
        )}
      </div>
    </article>
  );
}
