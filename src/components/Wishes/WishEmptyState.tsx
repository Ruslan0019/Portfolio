import Link from "next/link";

interface WishEmptyStateProps {
  /** True when filters/search are active — then we suggest resetting them. */
  filtered?: boolean;
}

export default function WishEmptyState({ filtered = false }: WishEmptyStateProps) {
  return (
    <div
      className="rounded-2xl border border-dashed border-line bg-surface/60 p-10 text-center"
      data-testid="wish-empty"
    >
      <p className="mb-2 font-display text-2xl text-text">
        {filtered ? "Nothing found" : "No wishes yet"}
      </p>
      <p className="mb-4 text-sm leading-relaxed text-muted">
        {filtered
          ? "Try changing the filter or search query."
          : "Add your first wish and it will appear here."}
      </p>
      {filtered && (
        <Link
          href="/wishes"
          className="inline-block rounded-full border border-line px-4 py-2 text-sm text-text transition-colors hover:border-accent/40 hover:text-accent"
        >
          Reset filters
        </Link>
      )}
    </div>
  );
}
