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
const FETCH_TIMEOUT_MS = 8000;
const STATUS_VALUES: WishStatus[] = ["wanted", "bought"];
const SORT_VALUES: WishSort[] = ["createdAt", "priceCents", "priority"];

type SearchParams = Record<string, string | string[] | undefined>;
type StatusFilter = WishStatus | "all";

interface WishesContentProps {
  query: string;
  page: number;
  status: StatusFilter;
  q: string;
  sort: WishSort;
  order: SortOrder;
}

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

function WishListSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-4 h-4 w-24 animate-pulse rounded bg-white/10" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-48 animate-pulse rounded-2xl bg-white/5"
          />
        ))}
      </div>
    </div>
  );
}

async function WishesContent({
  query,
  page,
  status,
  q,
  sort,
  order,
}: WishesContentProps) {
  let data: Paginated<Wish> | null = null;

  try {
    data = await apiGet<Paginated<Wish>>(`/wishes?${query}`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
  } catch {
    data = null;
  }

  if (!data) {
    return (
      <BackendUnavailable
        title="⚠️ Вишлист недоступен"
        message="Бэкенд не отвечает. Проверьте, что API запущен, и обновите страницу."
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit));
  const hasFilters = status !== "all" || q.length > 0;

  return (
    <>
      <p className="mb-4 text-sm text-textIcon">{wishCountLabel(data.total)}</p>

      {data.items.length === 0 ? (
        <WishEmptyState filtered={hasFilters} />
      ) : (
        <WishList wishes={data.items} />
      )}

      <Pagination
        basePath="/wishes"
        page={page}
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
    </>
  );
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

  return (
    <div className="min-h-screen bg-darkGray px-6 py-10 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col">
        <header className="mb-8">
          <p className="mb-1 text-sm uppercase tracking-wide text-textIcon">
            Личный вишлист
          </p>
          <h1 className="text-3xl font-bold text-text md:text-45px">Хотелки</h1>
          <p className="mt-2 text-textIcon">
            Список желанных вещей — и повод для подарка.
          </p>
        </header>

        <WishForm />

        <section className="mt-8">
          <WishFilters status={status} q={q} sort={sort} order={order} />

          <Suspense key={query.toString()} fallback={<WishListSkeleton />}>
            <WishesContent
              query={query.toString()}
              page={pageNumber}
              status={status}
              q={q}
              sort={sort}
              order={order}
            />
          </Suspense>
        </section>
      </div>

      <WishesToaster />
    </div>
  );
}
