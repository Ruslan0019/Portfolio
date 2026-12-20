"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiRefreshCw } from "react-icons/fi";

const REFRESH_INTERVAL_MS = 15_000;

/**
 * Re-runs the server component every 15 seconds so new requests appear without
 * a full page reload. Pauses automatically while the tab is hidden.
 */
export default function AiAutoRefresh() {
  const router = useRouter();
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (!enabled) return;

    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [enabled, router]);

  return (
    <button
      type="button"
      onClick={() => setEnabled((value) => !value)}
      aria-pressed={enabled}
      data-testid="ai-analytics-auto-refresh"
      className={`inline-flex items-center gap-2 self-start rounded-full border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors sm:self-auto ${
        enabled
          ? "border-accent/40 bg-accent/10 text-accent"
          : "border-line bg-surface/60 text-muted hover:border-accent/40 hover:text-text"
      }`}
      title={
        enabled
          ? "Live refresh every 15 seconds. Click to pause."
          : "Auto-refresh is paused. Click to resume."
      }
    >
      <FiRefreshCw
        size={12}
        aria-hidden
        className={enabled ? "animate-spin [animation-duration:4s]" : ""}
      />
      {enabled ? "Auto-refresh · 15s" : "Auto-refresh paused"}
    </button>
  );
}
