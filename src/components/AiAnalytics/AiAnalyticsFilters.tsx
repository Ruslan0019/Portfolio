"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AI_ANALYTICS_PERIODS,
  AI_KIND_LABELS,
  AI_PERIOD_LABELS,
  AI_REQUEST_KINDS,
  AI_REQUEST_STATUSES,
  AI_STATUS_LABELS,
} from "@/lib/ai-analytics";
import type { AiAnalyticsPeriod } from "@/lib/ai-analytics";
import type { AiRequestKind, AiRequestStatus } from "@/types/ai";

interface AiAnalyticsFiltersProps {
  period: AiAnalyticsPeriod;
  kind: AiRequestKind | "";
  status: AiRequestStatus | "";
  model: string;
}

const controlClass =
  "rounded-xl border border-line bg-ink/50 px-3.5 py-2.5 text-sm text-text placeholder:text-muted/50 transition-colors focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30";

export default function AiAnalyticsFilters({
  period,
  kind,
  status,
  model,
}: AiAnalyticsFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [modelInput, setModelInput] = useState(model);
  const [isPending, startTransition] = useTransition();
  const isFirstRender = useRef(true);
  const isResettingRef = useRef(false);

  // Keep the latest query params for the debounced model handler.
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const hasFilters =
    period !== "all" || kind !== "" || status !== "" || model !== "";

  function navigate(next: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParamsRef.current.toString());
    params.delete("page");

    for (const [key, value] of Object.entries(next)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }

    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (isResettingRef.current) {
      isResettingRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      navigate({ model: modelInput.trim() || undefined });
    }, 350);

    return () => clearTimeout(timer);
    // `modelInput` is the only trigger; navigate is recreated on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelInput]);

  return (
    <div
      className="mb-6 flex flex-col gap-3"
      aria-busy={isPending}
      data-pending={isPending ? "true" : undefined}
    >
      <div
        role="tablist"
        aria-label="Time period"
        className="flex flex-wrap gap-2"
      >
        {AI_ANALYTICS_PERIODS.map((value) => {
          const isActive = period === value;

          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() =>
                navigate({
                  period: value === "all" ? undefined : value,
                })
              }
              className={`rounded-full px-4 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-accent font-medium text-ink"
                  : "border border-line bg-surface/60 text-muted hover:border-accent/40 hover:text-text"
              }`}
              data-testid={`ai-analytics-period-${value}`}
            >
              {AI_PERIOD_LABELS[value]}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <select
          value={kind}
          onChange={(event) =>
            navigate({ kind: event.target.value || undefined })
          }
          aria-label="Filter by request kind"
          className={controlClass}
          data-testid="ai-analytics-kind"
        >
          <option value="">All kinds</option>
          {AI_REQUEST_KINDS.map((value) => (
            <option key={value} value={value}>
              {AI_KIND_LABELS[value]}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(event) =>
            navigate({ status: event.target.value || undefined })
          }
          aria-label="Filter by status"
          className={controlClass}
          data-testid="ai-analytics-status"
        >
          <option value="">All statuses</option>
          {AI_REQUEST_STATUSES.map((value) => (
            <option key={value} value={value}>
              {AI_STATUS_LABELS[value]}
            </option>
          ))}
        </select>

        <input
          type="search"
          value={modelInput}
          onChange={(event) => setModelInput(event.target.value)}
          placeholder="Filter by model key…"
          maxLength={200}
          aria-label="Filter by model key"
          className={`${controlClass} flex-1`}
          data-testid="ai-analytics-model"
        />

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              if (modelInput) {
                isResettingRef.current = true;
                setModelInput("");
              }
              navigate({
                period: undefined,
                kind: undefined,
                status: undefined,
                model: undefined,
              });
            }}
            className="rounded-full border border-line px-4 py-2.5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-text"
            data-testid="ai-analytics-reset"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
