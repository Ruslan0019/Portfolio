import type { AiRequestKind, AiRequestStatus } from "@/types/ai";

export const AI_REQUEST_KINDS: readonly AiRequestKind[] = [
  "chat",
  "review",
  "ping",
];

export const AI_REQUEST_STATUSES: readonly AiRequestStatus[] = [
  "ok",
  "error",
  "aborted",
];

export const AI_ANALYTICS_PERIODS = ["24h", "7d", "30d", "all"] as const;
export type AiAnalyticsPeriod = (typeof AI_ANALYTICS_PERIODS)[number];

/** Badge classes for a request status. */
export function statusToneClasses(status: string): string {
  switch (status) {
    case "ok":
      return "border-accent/30 bg-accent/10 text-accent";
    case "error":
      return "border-rose-300/30 bg-rose-300/10 text-rose-200";
    case "aborted":
      return "border-amber-300/30 bg-amber-300/10 text-amber-200";
    default:
      return "border-line bg-ink/40 text-muted";
  }
}

/** Progress bar fill classes for a request status. */
export function statusBarClass(status: string): string {
  switch (status) {
    case "ok":
      return "bg-accent/70";
    case "error":
      return "bg-rose-300/70";
    case "aborted":
      return "bg-amber-300/70";
    default:
      return "bg-muted/50";
  }
}

export const AI_KIND_LABELS: Record<AiRequestKind, string> = {
  chat: "Chat",
  review: "Review",
  ping: "Ping",
};

export const AI_STATUS_LABELS: Record<AiRequestStatus, string> = {
  ok: "OK",
  error: "Error",
  aborted: "Aborted",
};

export const AI_PERIOD_LABELS: Record<AiAnalyticsPeriod, string> = {
  "24h": "24 hours",
  "7d": "7 days",
  "30d": "30 days",
  all: "All time",
};

/** ISO start bound for a period preset, or `undefined` for all time. */
export function periodStart(period: AiAnalyticsPeriod): string | undefined {
  if (period === "all") return undefined;

  const hours = period === "24h" ? 24 : period === "7d" ? 7 * 24 : 30 * 24;
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

/** Formats a duration in milliseconds as `450 ms` or `1.25 s`; null → em dash. */
export function formatLatency(ms: number | null | undefined): string {
  if (ms == null || !Number.isFinite(ms)) return "—";
  if (ms <= 0) return "0 ms";
  if (ms < 1000) return `${Math.round(ms)} ms`;

  const seconds = ms / 1000;
  return `${seconds.toFixed(seconds < 10 ? 2 : 1)} s`;
}

/** Formats an optional token count, showing an em dash when unreported. */
export function formatTokenValue(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return formatCount(value);
}

/** Share of `part` in `total`, e.g. `96.4%`; em dash when empty. */
export function formatShare(part: number, total: number): string {
  if (total <= 0) return "—";
  return `${((part / total) * 100).toFixed(1)}%`;
}

/** Thousands-separated integer (deterministic, no locale surprises). */
export function formatCount(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Math.round(value).toLocaleString("en-US");
}

export type MetricDirection = "up" | "down" | "flat";

export interface MetricDelta {
  text: string;
  direction: MetricDirection;
}

/**
 * Change against the previous period: relative percent, or percentage points
 * for rates. Zero previous values report `new` instead of dividing by zero.
 */
export function formatDelta(
  current: number | null | undefined,
  previous: number | null | undefined,
  unit: "percent" | "points" = "percent",
): MetricDelta | null {
  if (current == null || previous == null) return null;
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return null;

  if (unit === "points") {
    const diff = current - previous;
    if (Math.abs(diff) < 0.05) {
      return { text: "0.0 pp", direction: "flat" };
    }
    return {
      text: `${diff > 0 ? "+" : ""}${diff.toFixed(1)} pp`,
      direction: diff > 0 ? "up" : "down",
    };
  }

  if (previous === 0) {
    if (current === 0) return { text: "0%", direction: "flat" };
    return { text: "new", direction: "up" };
  }

  const change = ((current - previous) / Math.abs(previous)) * 100;
  if (Math.abs(change) < 0.05) return { text: "0%", direction: "flat" };

  return {
    text: `${change > 0 ? "+" : ""}${change.toFixed(1)}%`,
    direction: change > 0 ? "up" : "down",
  };
}

/** Compact UTC timestamp for server-rendered log rows. */
export function formatLogTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const formatted = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date);

  return `${formatted} UTC`;
}
