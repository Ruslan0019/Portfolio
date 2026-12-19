"use client";

import { FiCpu, FiRefreshCw } from "react-icons/fi";
import type { AiModelInfo, AiProvider } from "@/types/ai";

const PROVIDER_LABELS: Record<AiProvider, string> = {
  google: "Google Gemini",
  openrouter: "OpenRouter",
};

interface ChatModelBarProps {
  models: AiModelInfo[];
  modelsLoaded: boolean;
  modelsError: string | null;
  selectedModel: string | null;
  activeModel: AiModelInfo | null;
  fallbackNotice: string | null;
  disabled: boolean;
  compact?: boolean;
  onSelect: (modelKey: string) => void;
  onRetryModels: () => void;
}

interface ProviderGroup {
  provider: AiProvider;
  label: string;
  models: AiModelInfo[];
}

function groupModels(models: AiModelInfo[]): ProviderGroup[] {
  const groups: ProviderGroup[] = [];

  for (const model of models) {
    let group = groups.find((item) => item.provider === model.provider);

    if (!group) {
      group = {
        provider: model.provider,
        label: PROVIDER_LABELS[model.provider] ?? model.provider,
        models: [],
      };
      groups.push(group);
    }

    group.models.push(model);
  }

  return groups;
}

/**
 * Compact model selector under the chat header, shared by the `/chat` page
 * and the floating widget. The displayed value is the model that is actually
 * answering (it updates live when the backend switches to a fallback).
 */
export default function ChatModelBar({
  models,
  modelsLoaded,
  modelsError,
  selectedModel,
  activeModel,
  fallbackNotice,
  disabled,
  compact = false,
  onSelect,
  onRetryModels,
}: ChatModelBarProps) {
  const groups = groupModels(models);
  const currentKey = selectedModel ?? activeModel?.key ?? "";
  const current =
    models.find((model) => model.key === currentKey) ?? activeModel;

  return (
    <div
      className={`border-b border-line/70 bg-ink/20 ${
        compact ? "px-3 py-2" : "px-3 py-2.5 md:px-5"
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted/70"
        >
          <FiCpu size={13} />
          {!compact && <span>Model</span>}
        </span>

        {models.length > 0 ? (
          <select
            aria-label="AI model"
            value={currentKey}
            onChange={(event) => onSelect(event.target.value)}
            disabled={disabled}
            title={current?.description ?? current?.label}
            className="min-w-0 flex-1 cursor-pointer truncate rounded-lg border border-line/80 bg-ink/50 px-2 py-1.5 text-xs font-medium text-text outline-none transition-colors hover:border-accent/40 focus:border-accent/60 disabled:cursor-not-allowed disabled:opacity-80"
          >
            {groups.map((group) => (
              <optgroup key={group.provider} label={group.label}>
                {group.models.map((model) => (
                  <option key={model.key} value={model.key}>
                    {model.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        ) : (
          <>
            <span
              role="status"
              title={modelsError ?? undefined}
              className={`min-w-0 flex-1 truncate text-xs ${
                modelsLoaded && !modelsError
                  ? "text-red-300"
                  : modelsError
                    ? "text-amber-300/90"
                    : "text-muted/70"
              }`}
            >
              {!modelsLoaded
                ? "Loading models…"
                : modelsError ?? "AI is not configured"}
            </span>

            {modelsError && (
              <button
                type="button"
                onClick={onRetryModels}
                aria-label="Reload AI models"
                title="Reload AI models"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-ink/40 text-muted transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent"
              >
                <FiRefreshCw size={13} aria-hidden />
              </button>
            )}
          </>
        )}

        {modelsError && models.length > 0 && (
          <button
            type="button"
            onClick={onRetryModels}
            aria-label="Reload AI models"
            title="Reload AI models"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-ink/40 text-muted transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-accent"
          >
            <FiRefreshCw size={13} aria-hidden />
          </button>
        )}
      </div>

      {fallbackNotice ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-1.5 text-[11px] leading-relaxed text-amber-300/90"
        >
          {fallbackNotice}
        </p>
      ) : (
        !compact &&
        current?.description && (
          <p className="mt-1.5 truncate text-[11px] leading-relaxed text-muted/60">
            {current.description}
          </p>
        )
      )}
    </div>
  );
}
