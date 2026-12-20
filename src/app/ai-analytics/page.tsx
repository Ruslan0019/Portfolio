import type { Metadata } from "next";
import { Suspense } from "react";
import { FiActivity, FiDatabase, FiZap } from "react-icons/fi";
import AiAnalyticsFilters from "@/components/AiAnalytics/AiAnalyticsFilters";
import AiAutoRefresh from "@/components/AiAnalytics/AiAutoRefresh";
import AiLogsTable from "@/components/AiAnalytics/AiLogsTable";
import AiSummary from "@/components/AiAnalytics/AiSummary";
import Pagination from "@/components/Pagination/Pagination";
import BackendUnavailable from "@/components/UI/BackendUnavailable";
import {
  AI_REQUEST_KINDS,
  AI_REQUEST_STATUSES,
  formatCount,
  periodStart,
} from "@/lib/ai-analytics";
import type { AiAnalyticsPeriod } from "@/lib/ai-analytics";
import { apiGet } from "@/lib/api";
import type {
  AiAnalyticsSummary,
  AiLogsPage,
  AiRequestKind,
  AiRequestStatus,
} from "@/types/ai";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Analytics",
  description:
    "Public analytics for the portfolio AI chat: request volume, latency, TTFT, tokens, model fallbacks, and request logs.",
};

const LIMIT = 20;
const FETCH_TIMEOUT_MS = 8000;
const MAX_PAGE = 100_000;
const MAX_MODEL_FILTER_LENGTH = 200;

type SearchParams = Record<string, string | string[] | undefined>;

const FEATURES = [
  { icon: FiDatabase, label: "PostgreSQL logs" },
  { icon: FiActivity, label: "TTFT, latency, tokens" },
  { icon: FiZap, label: "Live on this site" },
] as const;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePeriod(value: string | undefined): AiAnalyticsPeriod {
  return value === "24h" || value === "7d" || value === "30d" || value === "all"
    ? value
    : "all";
}

function parseKind(value: string | undefined): AiRequestKind | "" {
  return AI_REQUEST_KINDS.includes(value as AiRequestKind)
    ? (value as AiRequestKind)
    : "";
}

function parseStatus(value: string | undefined): AiRequestStatus | "" {
  return AI_REQUEST_STATUSES.includes(value as AiRequestStatus)
    ? (value as AiRequestStatus)
    : "";
}

function parsePage(value: string | undefined): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(parsed, MAX_PAGE);
}

interface AnalyticsContentProps {
  page: number;
  period: AiAnalyticsPeriod;
  kind: AiRequestKind | "";
  status: AiRequestStatus | "";
  model: string;
  summaryQuery: string;
  logsQuery: string;
}

function AnalyticsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-line/60 bg-surface/60"
          />
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="h-48 animate-pulse rounded-2xl border border-line/60 bg-surface/60" />
        <div className="h-48 animate-pulse rounded-2xl border border-line/60 bg-surface/60" />
      </div>

      <div className="mt-10 h-72 animate-pulse rounded-2xl border border-line/60 bg-surface/60" />
    </div>
  );
}

async function fetchLogsPage(query: string): Promise<AiLogsPage> {
  return apiGet<AiLogsPage>(`/ai/analytics/logs?${query}`, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
}

async function AiAnalyticsContent({
  page,
  period,
  kind,
  status,
  model,
  summaryQuery,
  logsQuery,
}: AnalyticsContentProps) {
  let summary: AiAnalyticsSummary | null = null;
  let logs: AiLogsPage | null = null;
  let effectivePage = page;

  try {
    [summary, logs] = await Promise.all([
      apiGet<AiAnalyticsSummary>(
        `/ai/analytics/summary${summaryQuery ? `?${summaryQuery}` : ""}`,
        { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
      ),
      fetchLogsPage(logsQuery),
    ]);

    if (logs.items.length === 0 && logs.total > 0) {
      const lastPage = Math.max(1, Math.ceil(logs.total / logs.limit));
      if (page > lastPage) {
        const fallbackParams = new URLSearchParams(logsQuery);
        fallbackParams.set("page", String(lastPage));
        logs = await fetchLogsPage(fallbackParams.toString());
        effectivePage = lastPage;
      }
    }
  } catch {
    summary = null;
    logs = null;
  }

  if (!summary || !logs) {
    return (
      <BackendUnavailable
        title="AI analytics is unavailable"
        message="The backend is not responding. Make sure the API is running and refresh the page."
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(logs.total / logs.limit));
  const hasFilters =
    period !== "all" || kind !== "" || status !== "" || model !== "";

  return (
    <>
      <AiSummary summary={summary} />

      <section aria-labelledby="ai-logs-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent/80">
              Request logs
            </p>
            <h2
              id="ai-logs-heading"
              className="mt-1 font-display text-2xl text-text"
            >
              AI chat requests
            </h2>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            {formatCount(logs.total)}{" "}
            {logs.total === 1 ? "request" : "requests"}
          </p>
        </div>

        <AiLogsTable logs={logs.items} hasFilters={hasFilters} />

        <Pagination
          basePath="/ai-analytics"
          page={effectivePage}
          totalPages={totalPages}
          total={logs.total}
          unit="requests"
          params={{
            period: period === "all" ? undefined : period,
            kind: kind || undefined,
            status: status || undefined,
            model: model || undefined,
          }}
        />
      </section>
    </>
  );
}

export default async function AiAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const period = parsePeriod(first(params.period));
  const kind = parseKind(first(params.kind));
  const status = parseStatus(first(params.status));
  const model = (first(params.model) ?? "")
    .trim()
    .slice(0, MAX_MODEL_FILTER_LENGTH);
  const page = parsePage(first(params.page));

  const from = periodStart(period);

  const summaryParams = new URLSearchParams();
  if (from) {
    summaryParams.set("from", from);
    summaryParams.set("compare", "1");
  }

  const logsParams = new URLSearchParams({
    page: String(page),
    limit: String(LIMIT),
  });
  if (from) logsParams.set("from", from);
  if (kind) logsParams.set("kind", kind);
  if (status) logsParams.set("status", status);
  if (model) logsParams.set("model", model);

  const summaryQuery = summaryParams.toString();
  const logsQuery = logsParams.toString();
  const contentKey = `${period}|${kind}|${status}|${model}|${page}`;

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink px-5 pb-16 pt-10 md:px-8 md:pb-24 md:pt-16">
      <div
        aria-hidden="true"
        className="home-grid home-fade pointer-events-none absolute inset-0 opacity-50"
      />

      <div className="relative mx-auto w-full max-w-[1200px]">
        <header className="mb-8 grid gap-4 md:mb-12 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent/80">
              04 / AI Analytics
            </p>
            <p className="mt-3 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60 md:block">
              Public metrics
            </p>
          </div>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl leading-tight text-text md:text-4xl xl:text-[42px]">
                AI Analytics
              </h1>
              <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
                Usage metrics and request logs for the portfolio AI chat —
                TTFT, latency, input and output tokens, model fallbacks, and
                errors, recorded in PostgreSQL as requests happen.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;

                return (
                  <li
                    key={feature.label}
                    className="flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted"
                  >
                    <Icon size={12} className="text-accent" aria-hidden />
                    {feature.label}
                  </li>
                );
              })}
            </ul>
          </div>
        </header>

        <div className="md:pl-[212px]">
          <AiAnalyticsFilters
            period={period}
            kind={kind}
            status={status}
            model={model}
          />

          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <p className="max-w-2xl text-xs leading-relaxed text-muted">
              Summary metrics follow the selected time period; kind, status, and
              model filters refine the request table below. For periods other
              than all time, changes compare with the preceding period of equal
              length. TTFT is measured to the first visible token and includes
              tool calls and fallback attempts.
            </p>
            <AiAutoRefresh />
          </div>

          <Suspense key={contentKey} fallback={<AnalyticsSkeleton />}>
            <AiAnalyticsContent
              page={page}
              period={period}
              kind={kind}
              status={status}
              model={model}
              summaryQuery={summaryQuery}
              logsQuery={logsQuery}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
