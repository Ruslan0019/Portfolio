import Link from "next/link";

interface PaginationProps {
  basePath: string;
  page: number;
  totalPages: number;
  total: number;
  /** Что считаем: «хотелок», «пользователей» и т.д. */
  unit: string;
  /** Query-параметры, которые нужно сохранить при переходе по страницам. */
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

/** Общая пагинация для серверных страниц: «Назад / страница / Вперёд». */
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
      aria-label="Пагинация"
      className="mt-10 flex flex-wrap items-center justify-center gap-4 text-text"
    >
      {page > 1 ? (
        <Link
          href={buildHref(basePath, page - 1, params)}
          className="rounded-lg border border-border px-4 py-2 hover:opacity-80"
        >
          ← Назад
        </Link>
      ) : (
        <span className="rounded-lg border border-border/40 px-4 py-2 text-textIcon/40">
          ← Назад
        </span>
      )}

      <span className="text-textIcon">
        Страница {page} из {totalPages} · {total} {unit}
      </span>

      {page < totalPages ? (
        <Link
          href={buildHref(basePath, page + 1, params)}
          className="rounded-lg border border-border px-4 py-2 hover:opacity-80"
        >
          Вперёд →
        </Link>
      ) : (
        <span className="rounded-lg border border-border/40 px-4 py-2 text-textIcon/40">
          Вперёд →
        </span>
      )}
    </nav>
  );
}
