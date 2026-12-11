interface BackendUnavailableProps {
  title?: string;
  message?: string;
}

/** Общий блок «бэкенд недоступен» — используется на страницах, читающих API. */
export default function BackendUnavailable({
  title = "⚠️ Backend is unavailable",
  message = "The API is not responding right now. Please try again later.",
}: BackendUnavailableProps) {
  return (
    <div className="mx-auto my-10 max-w-xl rounded-2xl border border-border bg-[#272D2B] p-6 text-center">
      <p className="mb-2 text-2xl text-text">{title}</p>
      <p className="text-textIcon">{message}</p>
    </div>
  );
}
