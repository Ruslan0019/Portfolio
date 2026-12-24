export default function ReaderSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <div className="h-5 w-1/4 animate-pulse rounded bg-surface/60" />
      <div className="h-16 w-full animate-pulse rounded bg-surface/60" />
      <div className="h-4 w-full animate-pulse rounded bg-surface/60" />
      <div className="h-6 animate-pulse rounded bg-surface/60 opacity-50" />
      <div className="grid gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-surface/60" />
        ))}
      </div>
    </div>
  );
}
