"use client";

import { FiCode, FiCpu, FiMessageCircle, FiZap } from "react-icons/fi";

interface ChatEmptyStateProps {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
  /** Compact variant for the floating widget. */
  compact?: boolean;
}

const SUGGESTIONS = [
  {
    icon: FiMessageCircle,
    title: "Introduction",
    prompt: "Hi! What can you do and how can you help me?",
  },
  {
    icon: FiCode,
    title: "Side project idea",
    prompt:
      "Suggest a small side-project idea for a full-stack developer portfolio.",
  },
  {
    icon: FiZap,
    title: "Explain simply",
    prompt: "Explain the difference between SSR and SSG in simple terms.",
  },
  {
    icon: FiCpu,
    title: "Learning advice",
    prompt: "Give a practical tip on how to learn TypeScript more effectively.",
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
            className={`relative flex items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent ${
              compact ? "h-11 w-11" : "h-14 w-14"
            }`}
          >
            <FiCpu size={compact ? 20 : 26} />
          </div>
        </div>

        <h2
          className={`max-w-md font-display leading-tight text-text ${
            compact ? "text-lg" : "text-2xl"
          }`}
        >
          How can I help?
        </h2>
        <p
          className={`mt-2 max-w-md leading-relaxed text-muted ${
            compact ? "text-xs" : "text-sm"
          }`}
        >
          {compact
            ? "Ask a question — the answer will appear here."
            : "Ask a question — the answer will stream in here, and the conversation history is stored on the server."}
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
                className="group flex items-start gap-2.5 rounded-2xl border border-line bg-ink/40 p-3 text-left transition-colors hover:border-accent/40 hover:bg-surfaceRaised disabled:pointer-events-none disabled:opacity-50 sm:gap-3 sm:p-3.5"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-ink/50 text-muted transition-colors group-hover:border-accent/30 group-hover:text-accent">
                  <Icon size={15} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug text-text">
                    {suggestion.title}
                  </span>
                  {!compact && (
                    <span className="mt-0.5 hidden text-xs leading-relaxed text-muted/80 sm:block">
                      {suggestion.prompt}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {!compact && (
          <p className="mt-4 hidden font-mono text-[10px] uppercase tracking-[0.2em] text-muted/50 sm:block">
            Streaming · History · Idempotent retries
          </p>
        )}
      </div>
    </div>
  );
}
