import {
  AI_KIND_LABELS,
  AI_STATUS_LABELS,
  formatCount,
  formatLatency,
  formatLogTime,
  formatTokenValue,
  statusToneClasses,
} from "@/lib/ai-analytics";
import type { AiRequestLog } from "@/types/ai";

interface AiLogsTableProps {
  logs: AiRequestLog[];
  /** True when kind/status/model/period filters are active. */
  hasFilters: boolean;
}

function logStatusLabel(log: AiRequestLog): string {
  return AI_STATUS_LABELS[log.status] ?? log.status;
}

function modelPrimary(log: AiRequestLog): string {
  return (
    log.modelLabel ??
    log.modelKey ??
    log.requestedModelKey ??
    "Unknown model"
  );
}

function detailText(log: AiRequestLog): string {
  if (log.status === "error") {
    const code = log.errorCode ?? "AI_UPSTREAM_FAILED";
    return log.statusCode != null ? `${code} (${log.statusCode})` : code;
  }

  if (log.status === "aborted") {
    return log.outputChars > 0
      ? `aborted after ${formatCount(log.outputChars)} chars`
      : "aborted before answer";
  }

  if (log.finishReason) return log.finishReason;
  return "—";
}

export default function AiLogsTable({ logs, hasFilters }: AiLogsTableProps) {
  if (logs.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface/50 p-8 text-center">
        <p className="font-display text-2xl text-text">
          {hasFilters ? "No matching requests" : "No AI requests yet"}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {hasFilters
            ? "Try a wider time period or reset the filters."
            : "New chat requests will appear here as soon as the AI chat is used."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface/50">
      <table className="w-full min-w-[1380px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-ink/40 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            <th scope="col" className="whitespace-nowrap px-4 py-3 font-normal">
              Time (UTC)
            </th>
            <th scope="col" className="whitespace-nowrap px-4 py-3 font-normal">
              Kind
            </th>
            <th scope="col" className="whitespace-nowrap px-4 py-3 font-normal">
              Status
            </th>
            <th scope="col" className="px-4 py-3 font-normal">
              Model
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-4 py-3 font-normal"
              title="Time to the first visible token (includes tool calls and fallback)"
            >
              TTFT
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-4 py-3 font-normal"
              title="Full request latency, including failed attempts and fallback"
            >
              Latency
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-4 py-3 text-right font-normal"
            >
              Input
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-4 py-3 text-right font-normal"
            >
              Output
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-4 py-3 text-right font-normal"
            >
              Total
            </th>
            <th scope="col" className="px-4 py-3 font-normal">
              Tools
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-4 py-3 font-normal"
            >
              Attempts
            </th>
            <th scope="col" className="px-4 py-3 font-normal">
              Detail
            </th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => {
            const toolNames = log.toolNames?.join(", ");

            return (
              <tr
                key={log.id}
                className="border-b border-line/60 align-top transition-colors last:border-b-0 hover:bg-white/[0.02]"
                data-testid={`ai-log-row-${log.id}`}
              >
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-muted">
                  <time dateTime={log.startedAt}>
                    {formatLogTime(log.startedAt)}
                  </time>
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-muted">
                  {AI_KIND_LABELS[log.kind] ?? log.kind}
                </td>

                <td className="whitespace-nowrap px-4 py-3">
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${statusToneClasses(log.status)}`}
                  >
                    {logStatusLabel(log)}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <div
                    className="max-w-[220px] truncate text-text"
                    title={modelPrimary(log)}
                  >
                    {modelPrimary(log)}
                  </div>
                  {log.modelKey && log.modelKey !== log.modelLabel && (
                    <div
                      className="max-w-[220px] truncate font-mono text-[10px] text-muted/70"
                      title={log.modelKey}
                    >
                      {log.modelKey}
                    </div>
                  )}
                  {log.fallbackUsed && (
                    <span className="mt-1 inline-flex rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-accent">
                      fallback
                    </span>
                  )}
                </td>

                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-text">
                  {formatLatency(log.firstTokenMs)}
                </td>

                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-text">
                  {formatLatency(log.latencyMs)}
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[11px] text-text">
                  {formatTokenValue(log.promptTokens)}
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[11px] text-text">
                  {formatTokenValue(log.completionTokens)}
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-[11px] text-text">
                  {formatTokenValue(log.totalTokens)}
                </td>

                <td className="px-4 py-3">
                  {log.toolCalls > 0 ? (
                    <span
                      className="block max-w-[180px] truncate font-mono text-[11px] text-text"
                      title={toolNames || `${log.toolCalls} tool calls`}
                    >
                      {log.toolCalls}
                      {toolNames ? ` · ${toolNames}` : ""}
                    </span>
                  ) : (
                    <span className="text-muted/60">—</span>
                  )}
                </td>

                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-text">
                  {log.attemptCount > 0 ? log.attemptCount : "—"}
                </td>

                <td className="px-4 py-3">
                  <span
                    className={`block max-w-[200px] truncate font-mono text-[11px] ${
                      log.status === "error" ? "text-rose-200" : "text-muted"
                    }`}
                    title={detailText(log)}
                  >
                    {detailText(log)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
