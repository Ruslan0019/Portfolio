import type { Metadata } from "next";
import { Suspense } from "react";
import BackendUnavailable from "@/components/UI/BackendUnavailable";
import Pagination from "@/components/Pagination/Pagination";
import WishEmptyState from "@/components/Wishes/WishEmptyState";
import WishFilters from "@/components/Wishes/WishFilters";
import WishForm from "@/components/Wishes/WishForm";
import WishList from "@/components/Wishes/WishList";
import WishesToaster from "@/components/Wishes/WishesToaster";
import { apiGet } from "@/lib/api";
import { wishCountLabel } from "@/lib/wishes";
import type {
  Paginated,
  SortOrder,
  Wish,
  WishSort,
  WishStatus,
} from "@/types/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wishes | Afanasiev Ruslan",
  description: "Личный вишлист: список желанных вещей и подарков.",
};

const LIMIT = 12;
const STATUS_VALUES: WishStatus[] = ["wanted", "bought"];
const SORT_VALUES: WishSort[] = ["createdAt", "priceCents", "priority"];

type SearchParams = Record<string, string | string[] | undefined>;
type StatusFilter = WishStatus | "all";

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseStatus(value: string | undefined): StatusFilter {
  return STATUS_VALUES.includes(value as WishStatus)
    ? (value as WishStatus)
    : "all";
}

function parseSort(value: string | undefined): WishSort {
  return SORT_VALUES.includes(value as WishSort) ? (value as WishSort) : "createdAt";
}

export default async function WishesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const status = parseStatus(first(params.status));
  const q = (first(params.q) ?? "").trim().slice(0, 120);
  const sort = parseSort(first(params.sort));
  const order: SortOrder = first(params.order) === "asc" ? "asc" : "desc";
  const pageNumber = Math.max(1, Number(first(params.page)) || 1);

  const query = new URLSearchParams({
    page: String(pageNumber),
    limit: String(LIMIT),
    sort,
    order,
  });

  if (status !== "all") query.set("status", status);
  if (q) query.set("q", q);

  let data: Paginated<Wish> | null = null;

  try {
    data = await apiGet<Paginated<Wish>>(`/wishes?${query.toString()}`);
  } catch {
    data = null;
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  const hasFilters = status !== "all" || q.length > 0;

  return (
    <div className="min-h-screen bg-darkGray px-6 py-10 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col">
        <header className="mb-8">
          <p className="mb-1 text-sm uppercase tracking-wide text-textIcon">
            Личный вишлист
          </p>
          <h1 className="text-3xl font-bold text-text md:text-45px">Хотелки</h1>
          <p className="mt-2 text-textIcon">
            {data
              ? wishCountLabel(data.total)
              : "Список желанных вещей — и повод для подарка."}
          </p>
        </header>

        <WishForm />

        <section className="mt-8">
          <Suspense
            fallback={<div className="mb-6 h-24 animate-pulse rounded-xl bg-white/5" />}
          >
            <WishFilters status={status} q={q} sort={sort} order={order} />
          </Suspense>

          {!data ? (
            <BackendUnavailable
              title="⚠️ Вишлист недоступен"
              message="Бэкенд не отвечает. Проверьте, что API запущен, и обновите страницу."
            />
          ) : data.items.length === 0 ? (
            <WishEmptyState filtered={hasFilters} />
          ) : (
            <WishList wishes={data.items} />
          )}

          {data && (
            <Pagination
              basePath="/wishes"
              page={pageNumber}
              totalPages={totalPages}
              total={data.total}
              unit="хотелок"
              params={{
                status: status === "all" ? undefined : status,
                q: q || undefined,
                sort: sort === "createdAt" ? undefined : sort,
                order: sort === "createdAt" ? undefined : order,
              }}
            />
          )}
        </section>
      </div>

      <WishesToaster />
    </div>
  );
}
