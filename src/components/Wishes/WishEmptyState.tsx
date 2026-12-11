import Link from "next/link";

interface WishEmptyStateProps {
  /** true, если включены фильтры/поиск — тогда предлагаем их сбросить. */
  filtered?: boolean;
}

export default function WishEmptyState({ filtered = false }: WishEmptyStateProps) {
  return (
    <div
      className="rounded-2xl border border-dashed border-border bg-[#272D2B]/60 p-10 text-center"
      data-testid="wish-empty"
    >
      <p className="mb-2 text-xl text-text">
        {filtered ? "Ничего не нашлось" : "Пока желаний нет"}
      </p>
      <p className="mb-4 text-textIcon">
        {filtered
          ? "Попробуйте изменить фильтр или поисковый запрос."
          : "Добавьте первую хотелку — она появится здесь."}
      </p>
      {filtered && (
        <Link
          href="/wishes"
          className="inline-block rounded-lg border border-border px-4 py-2 text-sm text-text hover:opacity-80"
        >
          Сбросить фильтры
        </Link>
      )}
    </div>
  );
}
