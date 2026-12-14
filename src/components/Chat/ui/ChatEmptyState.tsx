"use client";

import { FiCode, FiCpu, FiMessageCircle, FiZap } from "react-icons/fi";

interface ChatEmptyStateProps {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
  /** Компактный вариант для плавающего виджета. */
  compact?: boolean;
}

const SUGGESTIONS = [
  {
    icon: FiMessageCircle,
    title: "Знакомство",
    prompt: "Привет! Что ты умеешь и чем можешь помочь?",
  },
  {
    icon: FiCode,
    title: "Идея пет-проекта",
    prompt:
      "Предложи идею небольшого пет-проекта для портфолио full-stack разработчика.",
  },
  {
    icon: FiZap,
    title: "Объясни просто",
    prompt: "Объясни простыми словами, чем отличаются SSR и SSG.",
  },
  {
    icon: FiCpu,
    title: "Совет по обучению",
    prompt: "Дай практический совет, как эффективнее изучать TypeScript.",
  },
] as const;

export default function ChatEmptyState({
  onSelect,
  disabled = false,
  compact = false,
}: ChatEmptyStateProps) {
  const suggestions = compact ? SUGGESTIONS.slice(0, 2) : SUGGESTIONS;

  return (
    <div className={`flex min-h-full flex-col ${compact ? "py-4" : "px-2 py-5"}`}>
      <div className="m-auto flex w-full max-w-2xl flex-col items-center text-center">
        <div className={compact ? "relative mb-3" : "relative mb-4"}>
          <div
            aria-hidden
            className="absolute inset-0 rounded-full bg-emerald-400/25 blur-2xl"
          />
          <div
            className={`relative flex items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-300 via-teal-400 to-cyan-500 text-darkGray shadow-xl shadow-emerald-500/20 ${
              compact ? "h-11 w-11" : "h-14 w-14"
            }`}
          >
            <FiCpu size={compact ? 20 : 26} />
          </div>
        </div>

        <h2
          className={`max-w-md font-bold not-italic text-text ${
            compact ? "text-lg" : "text-2xl"
          }`}
        >
          Чем могу помочь?
        </h2>
        <p
          className={`mt-1.5 max-w-md leading-relaxed text-textIcon ${
            compact ? "text-xs" : "text-sm"
          }`}
        >
          {compact
            ? "Задайте вопрос — ответ появится здесь."
            : "Задайте вопрос — ответ будет появляться здесь по мере генерации. История беседы сохранится на сервере."}
        </p>

        <div
          className={`mt-5 grid w-full grid-cols-1 gap-2.5 ${
            compact ? "" : "sm:grid-cols-2"
          }`}
        >
          {suggestions.map((suggestion) => {
            const Icon = suggestion.icon;

            return (
              <button
                key={suggestion.title}
                type="button"
                disabled={disabled}
                onClick={() => onSelect(suggestion.prompt)}
                className="group flex items-start gap-2.5 rounded-2xl border border-border bg-white/[0.03] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300/40 hover:bg-emerald-300/[0.06] disabled:pointer-events-none disabled:opacity-50 sm:gap-3 sm:p-3.5"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-text/5 text-textIcon transition-colors group-hover:bg-emerald-300/10 group-hover:text-emerald-200">
                  <Icon size={15} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug text-text">
                    {suggestion.title}
                  </span>
                  {!compact && (
                    <span className="mt-0.5 hidden text-xs leading-relaxed text-textIcon/80 sm:block">
                      {suggestion.prompt}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {!compact && (
          <p className="mt-4 hidden text-[11px] uppercase tracking-[0.2em] text-textIcon/50 sm:block">
            Streaming · История · Повтор без дублей
          </p>
        )}
      </div>
    </div>
  );
}
