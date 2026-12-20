import {
  AI_REQUEST_STATUSES,
  AI_STATUS_LABELS,
  formatCount,
  formatDelta,
  formatLatency,
  formatShare,
  formatTokenValue,
  statusBarClass,
} from "@/lib/ai-analytics";
import type { MetricDelta } from "@/lib/ai-analytics";
import type { AiAnalyticsSummary } from "@/types/ai";

type DeltaTone = "good" | "bad" | "neutral";

interface CardDelta {
  text: string;
  tone: DeltaTone;
}

interface MetricCardProps {
  label: string;
  value: string;
  hint: string;
  delta?: CardDelta | null;
}

const deltaToneClasses: Record<DeltaTone, string> = {
  good: "text-emerald-300",
  bad: "text-rose-300",
  neutral: "text-muted",
};

function toCardDelta(
  delta: MetricDelta | null,
  higherIsBetter: boolean | null,
): CardDelta | null {
  if (!delta) return null;

  if (delta.direction === "flat" || higherIsBetter === null) {
    return { text: delta.text, tone: "neutral" };
  }

  const good = (delta.direction === "up") === higherIsBetter;
  return { text: delta.text, tone: good ? "good" : "bad" };
}

function MetricCard({ label, value, hint, delta }: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-line bg-surface/60 p-4 md:p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        {label}
      </p>
      <p className="mt-2 font-sans text-2xl font-semibold text-text md:text-[28px]">
        {value}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">{hint}</p>
      {delta && (
        <p
          className={`mt-2 font-mono text-[10px] uppercase tracking-[0.1em] ${deltaToneClasses[delta.tone]}`}
        >
          vs previous: {delta.text}
        </p>
      )}
    </div>
  );
}

interface AiSummaryProps {
  summary: AiAnalyticsSummary;
}

export default function AiSummary({ summary }: AiSummaryProps) {
  const previous = summary.previous;
  const maxModelCount = Math.max(
    1,
    ...summary.byModel.map((row) => row.count),
  );
  const statusCounts = new Map(
    summary.byStatus.map((row) => [row.status, row.count]),
  );

  const currentSuccessRate =
    summary.total > 0 ? (summary.success / summary.total) * 100 : null;
  const previousSuccessRate =
    previous && previous.total > 0
      ? (previous.success / previous.total) * 100
      : null;
  const hasTokens = summary.tokenReports > 0;
  const hasPrevious = Boolean(previous && previous.total > 0);
  const hasPreviousTokens =
    hasPrevious && (previous?.tokenReports ?? 0) > 0;
  const tokenReportsHint = hasTokens
    ? `Reported for ${formatCount(summary.tokenReports)} of ${formatCount(summary.total)} requests`
    : "No token usage reported by providers yet";

  return (
    <section aria-label="AI usage summary" className="mb-10">
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <MetricCard
          label="Total requests"
          value={formatCount(summary.total)}
          hint={`${formatCount(summary.success)} ok · ${formatCount(summary.error)} errors · ${formatCount(summary.aborted)} aborted`}
          delta={toCardDelta(
            hasPrevious && previous
              ? formatDelta(summary.total, previous.total)
              : null,
            null,
          )}
        />
        <MetricCard
          label="Success rate"
          value={formatShare(summary.success, summary.total)}
          hint={`${formatCount(summary.success)} of ${formatCount(summary.total)} requests answered`}
          delta={toCardDelta(
            hasPrevious
              ? formatDelta(
                  currentSuccessRate,
                  previousSuccessRate,
                  "points",
                )
              : null,
            true,
          )}
        />
        <MetricCard
          label="Average latency"
          value={formatLatency(summary.avgLatencyMs)}
          hint={`P95 ${formatLatency(summary.p95LatencyMs)} · full request time`}
          delta={toCardDelta(
            hasPrevious && previous
              ? formatDelta(summary.avgLatencyMs, previous.avgLatencyMs)
              : null,
            false,
          )}
        />
        <MetricCard
          label="P95 latency"
          value={formatLatency(summary.p95LatencyMs)}
          hint="95% of requests finish faster"
          delta={toCardDelta(
            hasPrevious && previous
              ? formatDelta(summary.p95LatencyMs, previous.p95LatencyMs)
              : null,
            false,
          )}
        />
        <MetricCard
          label="Average TTFT"
          value={formatLatency(summary.avgFirstTokenMs)}
          hint={`P95 ${formatLatency(summary.p95FirstTokenMs)} · first visible token, incl. tools & fallback`}
          delta={toCardDelta(
            previous
              ? formatDelta(summary.avgFirstTokenMs, previous.avgFirstTokenMs)
              : null,
            false,
          )}
        />
        <MetricCard
          label="P95 TTFT"
          value={formatLatency(summary.p95FirstTokenMs)}
          hint="First visible token · includes tools & fallback"
          delta={toCardDelta(
            previous
              ? formatDelta(summary.p95FirstTokenMs, previous.p95FirstTokenMs)
              : null,
            false,
          )}
        />
        <MetricCard
          label="Input tokens"
          value={formatTokenValue(
            hasTokens ? summary.inputTokensTotal : null,
          )}
          hint={`Prompt tokens · ${tokenReportsHint}`}
          delta={toCardDelta(
            hasPreviousTokens && previous
              ? formatDelta(
                  summary.inputTokensTotal,
                  previous.inputTokensTotal,
                )
              : null,
            null,
          )}
        />
        <MetricCard
          label="Output tokens"
          value={formatTokenValue(
            hasTokens ? summary.outputTokensTotal : null,
          )}
          hint={`Completion tokens · ${tokenReportsHint}`}
          delta={toCardDelta(
            hasPreviousTokens && previous
              ? formatDelta(
                  summary.outputTokensTotal,
                  previous.outputTokensTotal,
                )
              : null,
            null,
          )}
        />
        <MetricCard
          label="Total tokens"
          value={formatTokenValue(hasTokens ? summary.totalTokens : null)}
          hint={
            hasTokens
              ? "Input + output tokens reported by providers"
              : tokenReportsHint
          }
          delta={toCardDelta(
            hasPreviousTokens && previous
              ? formatDelta(summary.totalTokens, previous.totalTokens)
              : null,
            null,
          )}
        />
        <MetricCard
          label="Tool calls"
          value={formatCount(summary.toolCallsTotal)}
          hint="Weather and other tool invocations in chat"
          delta={toCardDelta(
            hasPrevious && previous
              ? formatDelta(summary.toolCallsTotal, previous.toolCallsTotal)
              : null,
            null,
          )}
        />
      </div>

      {previous && (
        <p className="mt-3 text-xs text-muted">
          {hasPrevious
            ? "Changes compare with the preceding period of equal length"
            : "No requests in the preceding period of equal length"}
          {hasPreviousTokens && previous.tokenReports > 0
            ? ` · ${formatCount(previous.tokenReports)} requests reported tokens previously`
            : ""}
          .
        </p>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-line bg-surface/60 p-5">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            Requests by model
          </h2>

          {summary.byModel.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              No requests recorded for this period.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3.5">
              {summary.byModel.map((row) => (
                <li key={row.model} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate text-text" title={row.model}>
                      {row.model}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-muted">
                      {formatCount(row.count)} req ·{" "}
                      {formatTokenValue(hasTokens ? row.tokens : null)} tok
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-ink/60">
                    <div
                      className="h-full rounded-full bg-accent/60"
                      style={{
                        width: `${Math.max(4, (row.count / maxModelCount) * 100)}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface/60 p-5">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            Requests by status
          </h2>

          <ul className="mt-4 flex flex-col gap-3.5">
            {AI_REQUEST_STATUSES.map((status) => {
              const count = statusCounts.get(status) ?? 0;
              const share = summary.total > 0 ? count / summary.total : 0;

              return (
                <li key={status} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-text">
                      {AI_STATUS_LABELS[status]}
                    </span>
                    <span className="font-mono text-[11px] text-muted">
                      {formatCount(count)} · {formatShare(count, summary.total)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-ink/60">
                    <div
                      className={`h-full rounded-full ${statusBarClass(status)}`}
                      style={{
                        width: `${count > 0 ? Math.max(4, share * 100) : 0}%`,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
