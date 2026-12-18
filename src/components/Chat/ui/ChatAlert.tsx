"use client";

import { FiAlertTriangle, FiX } from "react-icons/fi";

interface ChatAlertProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  onDismiss?: () => void;
}

/** Error banner shown above the message composer. */
export default function ChatAlert({
  message,
  actionLabel,
  onAction,
  actionDisabled = false,
  onDismiss,
}: ChatAlertProps) {
  return (
    <div
      role="alert"
      className="mb-3 flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2.5 text-sm text-amber-100"
    >
      <FiAlertTriangle
        aria-hidden
        className="mt-0.5 shrink-0 text-amber-300"
        size={17}
      />

      <p className="min-w-0 flex-1 leading-relaxed">{message}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          disabled={actionDisabled}
          className="shrink-0 rounded-lg border border-amber-300/40 px-3 py-1 text-xs font-medium text-amber-100 transition-colors hover:bg-amber-300/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {actionLabel}
        </button>
      )}

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error message"
          className="shrink-0 rounded-md p-1 text-amber-200/70 transition-colors hover:bg-amber-300/10 hover:text-amber-100"
        >
          <FiX size={15} />
        </button>
      )}
    </div>
  );
}
