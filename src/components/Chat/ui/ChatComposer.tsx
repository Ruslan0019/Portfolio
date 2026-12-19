"use client";

import { useEffect, useRef, useState } from "react";
import { FiSend, FiSquare } from "react-icons/fi";
import { formatDuration } from "@/lib/ai-chat";

interface ChatComposerProps {
  /** Called only with non-empty text; the draft is cleared here. */
  onSend: (text: string) => void;
  onStop: () => void;
  /** Input, send button, and suggestions are locked while a request runs. */
  disabled: boolean;
  isBusy: boolean;
  maxLength: number;
  cooldownSeconds: number;
  /** Compact spacing for the floating widget. */
  compact?: boolean;
}

const MAX_TEXTAREA_HEIGHT = 160;

export default function ChatComposer({
  onSend,
  onStop,
  disabled,
  isBusy,
  maxLength,
  cooldownSeconds,
  compact = false,
}: ChatComposerProps) {
  // The draft is UI state: the model only receives finalized text.
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;

    element.style.height = "auto";
    element.style.height = `${Math.min(
      element.scrollHeight,
      MAX_TEXTAREA_HEIGHT,
    )}px`;
  }, [value]);

  useEffect(() => {
    if (!disabled) {
      textareaRef.current?.focus({ preventScroll: true });
    }
  }, [disabled]);

  const canSend = value.trim().length > 0 && !disabled && cooldownSeconds === 0;
  const nearLimit = value.length > maxLength * 0.9;

  function submit(): void {
    if (!canSend) return;

    const text = value;
    setValue("");
    onSend(text);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="relative"
    >
      <div
        className={`rounded-2xl border border-line bg-ink/50 shadow-inner shadow-black/20 transition-colors focus-within:border-accent/50 ${
          compact ? "p-1.5" : "p-2"
        }`}
      >
        <textarea
          ref={textareaRef}
          data-chat-input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey) return;
            if (event.nativeEvent.isComposing) return;

            event.preventDefault();
            submit();
          }}
          rows={1}
          maxLength={maxLength}
          disabled={disabled}
          placeholder={
            isBusy
              ? "AI is generating a reply…"
              : compact
                ? "Ask the AI…"
                : "Write a message… Enter to send"
          }
          aria-label="Message to AI"
          className={`max-h-40 w-full resize-none bg-transparent px-3 text-text placeholder:text-muted/50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            compact ? "py-2 text-sm leading-5" : "py-2.5 text-[15px] leading-6"
          }`}
        />

        <div className="flex items-center justify-between gap-3 px-1 pb-0.5 pt-1">
          {!compact && (
            <span className="hidden px-2 text-[11px] leading-relaxed text-muted/50 sm:inline">
              Enter to send · Shift+Enter for a new line
            </span>
          )}

          <span
            className={`ml-auto shrink-0 px-2 text-[11px] tabular-nums ${
              nearLimit ? "text-amber-300" : "text-muted/50"
            }`}
          >
            {value.length}/{maxLength}
          </span>

          {isBusy ? (
            <button
              type="button"
              onClick={onStop}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl border border-line font-medium text-muted transition-colors hover:border-red-400/50 hover:bg-red-400/10 hover:text-red-200 ${
                compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
              }`}
            >
              <FiSquare size={13} aria-hidden />
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl bg-accent font-semibold text-ink transition-colors hover:bg-[#b6e7cb] disabled:cursor-not-allowed disabled:opacity-40 ${
                compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
              }`}
            >
              <FiSend size={15} aria-hidden />
              Send
            </button>
          )}
        </div>
      </div>

      {cooldownSeconds > 0 && (
        <p className="mt-2 px-1 text-center text-xs text-amber-300/90">
          You can send again in {formatDuration(cooldownSeconds)}.
        </p>
      )}
    </form>
  );
}
