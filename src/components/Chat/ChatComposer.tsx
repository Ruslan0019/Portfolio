"use client";

import { useEffect, useRef } from "react";
import { FiSend, FiSquare } from "react-icons/fi";

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  /** input и кнопка отправки блокируются на время запроса. */
  disabled: boolean;
  isBusy: boolean;
  maxLength: number;
  cooldownSeconds: number;
}

const MAX_TEXTAREA_HEIGHT = 160;

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  disabled,
  isBusy,
  maxLength,
  cooldownSeconds,
}: ChatComposerProps) {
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

  const canSend =
    value.trim().length > 0 && !disabled && cooldownSeconds === 0;
  const nearLimit = value.length > maxLength * 0.9;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onSubmit();
      }}
      className="relative"
    >
      <div className="rounded-2xl border border-border bg-[#2A302E] p-2 shadow-inner shadow-black/20 transition-colors focus-within:border-emerald-300/40">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey) return;
            if (event.nativeEvent.isComposing) return;

            event.preventDefault();
            if (canSend) onSubmit();
          }}
          rows={1}
          maxLength={maxLength}
          disabled={disabled}
          placeholder={
            isBusy
              ? "AI формирует ответ…"
              : "Напишите сообщение… Enter — отправить"
          }
          aria-label="Сообщение для AI"
          className="max-h-40 w-full resize-none bg-transparent px-3 py-2.5 text-[15px] leading-6 text-text placeholder:text-textIcon/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div className="flex items-center justify-between gap-3 px-1 pb-0.5 pt-1">
          <span className="hidden px-2 text-[11px] leading-relaxed text-textIcon/50 sm:inline">
            Enter — отправить · Shift+Enter — новая строка
          </span>
          <span
            className={`ml-auto shrink-0 px-2 text-[11px] tabular-nums ${
              nearLimit ? "text-amber-300" : "text-textIcon/40"
            }`}
          >
            {value.length}/{maxLength}
          </span>

          {isBusy ? (
            <button
              type="button"
              onClick={onStop}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-sm font-medium text-textIcon transition-colors hover:border-red-400/50 hover:bg-red-400/10 hover:text-red-200"
            >
              <FiSquare size={13} aria-hidden />
              Стоп
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              className="flex shrink-0 items-center gap-1.5 rounded-xl bg-text px-4 py-2 text-sm font-semibold text-darkGray transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiSend size={15} aria-hidden />
              Отправить
            </button>
          )}
        </div>
      </div>

      {cooldownSeconds > 0 && (
        <p className="mt-2 px-1 text-center text-xs text-amber-300/90">
          Отправка будет доступна через {cooldownSeconds} с.
        </p>
      )}
    </form>
  );
}
