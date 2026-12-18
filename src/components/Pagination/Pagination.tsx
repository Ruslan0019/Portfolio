import Link from "next/link";

interface PaginationProps {
  basePath: string;
  page: number;
  totalPages: number;
  total: number;
  /** What we are counting: "wishes", "users", etc. */
  unit: string;
  /** Query parameters to preserve when navigating between pages. */
  params?: Record<string, string | undefined>;
}

function buildHref(
  basePath: string,
  page: number,
  params?: Record<string, string | undefined>,
): string {
  const search = new URLSearchParams();

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value) search.set(key, value);
  });

  search.set("page", String(page));

  return `${basePath}?${search.toString()}`;
}

/** Shared pagination for server-rendered pages: "Previous / page / Next". */
export default function Pagination({
  basePath,
  page,
  totalPages,
  total,
  unit,
  params,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm text-text"
    >
      {page > 1 ? (
        <Link
          href={buildHref(basePath, page - 1, params)}
          className="rounded-full border border-line px-4 py-2 transition-colors hover:border-accent/40 hover:text-accent"
        >
          ← Previous
        </Link>
      ) : (
        <span className="rounded-full border border-line/40 px-4 py-2 text-muted/40">
          ← Previous
        </span>
      )}

      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
        Page {page} of {totalPages} · {total} {unit}
      </span>

      {page < totalPages ? (
        <Link
          href={buildHref(basePath, page + 1, params)}
          className="rounded-full border border-line px-4 py-2 transition-colors hover:border-accent/40 hover:text-accent"
        >
          Next →
        </Link>
      ) : (
        <span className="rounded-full border border-line/40 px-4 py-2 text-muted/40">
          Next →
        </span>
      )}
    </nav>
  );
}
