interface BackendUnavailableProps {
  title?: string;
  message?: string;
}

/** Shared "backend unavailable" block used by pages that read the API. */
export default function BackendUnavailable({
  title = "⚠️ Backend is unavailable",
  message = "The API is not responding right now. Please try again later.",
}: BackendUnavailableProps) {
  return (
    <div className="mx-auto my-10 max-w-xl rounded-2xl border border-line bg-surface/70 p-6 text-center">
      <p className="mb-2 font-display text-2xl text-text">{title}</p>
      <p className="text-sm leading-relaxed text-muted">{message}</p>
    </div>
  );
}
