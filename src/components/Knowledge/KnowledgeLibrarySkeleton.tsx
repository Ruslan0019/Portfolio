export default function LibrarySkeleton() {
  return (
    <section aria-hidden="true" className="space-y-6">
      <div className="h-8 w-1/3 animate-pulse rounded bg-surface/60" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-line/60 bg-surface/60 p-5">
            <div className="h-4 w-1/2 animate-pulse rounded bg-surface" />
            <div className="mt-3 h-5 w-3/4 animate-pulse rounded bg-surface" />
            <div className="mt-2 h-3 w-full animate-pulse rounded bg-surface" />
            <div className="mt-3 h-10 w-full animate-pulse rounded bg-surface opacity-50" />
          </div>
        ))}
      </div>
    </section>
  );
}
