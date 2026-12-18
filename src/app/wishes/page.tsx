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
  title: "Wishes",
  description: "A personal wishlist of things I want and gift ideas.",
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
      <div className="mb-5 h-4 w-24 animate-pulse rounded bg-line/50" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-48 animate-pulse rounded-2xl border border-line/60 bg-surface/60"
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
        title="Wishlist is unavailable"
        message="The backend is not responding. Make sure the API is running and refresh the page."
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.limit));
  const hasFilters = status !== "all" || q.length > 0;

  return (
    <>
      <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
        {wishCountLabel(data.total)}
      </p>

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
        unit="wishes"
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
    <div className="relative min-h-screen overflow-hidden bg-ink px-5 py-12 md:px-8 md:py-16">
      <div
        aria-hidden="true"
        className="home-grid home-fade pointer-events-none absolute inset-0 opacity-50"
      />

      <div className="relative mx-auto flex max-w-[1200px] flex-col">
        <header className="mb-10 grid gap-4 md:mb-14 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent/80">
            Personal / Wishlist
          </p>
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl leading-tight text-text md:text-4xl xl:text-[42px]">
              Wishes
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
              Things I want and gift ideas — one simple list to keep track of
              them.
            </p>
          </div>
        </header>

        <div className="md:pl-[212px]">
          <WishForm />

          <section className="mt-10">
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
      </div>

      <WishesToaster />
    </div>
  );
}
