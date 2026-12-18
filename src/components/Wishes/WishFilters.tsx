"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { SortOrder, WishSort, WishStatus } from "@/types/api";

type StatusFilter = WishStatus | "all";

interface WishFiltersProps {
  status: StatusFilter;
  q: string;
  sort: WishSort;
  order: SortOrder;
}

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "wanted", label: "Wanted" },
  { value: "bought", label: "Bought" },
];

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "priceCents:asc", label: "Price: low to high" },
  { value: "priceCents:desc", label: "Price: high to low" },
  { value: "priority:desc", label: "Highest priority first" },
] as const;

const controlClass =
  "rounded-xl border border-line bg-ink/50 px-3.5 py-2.5 text-sm text-text placeholder:text-muted/50 transition-colors focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30";

export default function WishFilters({ status, q, sort, order }: WishFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(q);
  const [isPending, startTransition] = useTransition();
  const isFirstRender = useRef(true);

  // Keep the latest query params for the debounced search handler.
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const activeSort = `${sort}:${order}`;
  const hasFilters =
    status !== "all" || q.length > 0 || activeSort !== "createdAt:desc";

  function navigate(next: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParamsRef.current.toString());
    params.delete("page");

    for (const [key, value] of Object.entries(next)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }

    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      navigate({ q: search.trim() || undefined });
    }, 350);

    return () => clearTimeout(timer);
    // `search` is the only trigger; navigate is recreated on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div
      className="mb-6 flex flex-col gap-3"
      aria-busy={isPending}
      data-pending={isPending ? "true" : undefined}
    >
      <div
        role="tablist"
        aria-label="Filter by status"
        className="flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const isActive = status === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() =>
                navigate({
                  status: tab.value === "all" ? undefined : tab.value,
                })
              }
              className={`rounded-full px-4 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-accent font-medium text-ink"
                  : "border border-line bg-surface/60 text-muted hover:border-accent/40 hover:text-text"
              }`}
              data-testid={`wish-filter-${tab.value}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title…"
          aria-label="Search by title"
          className={`${controlClass} flex-1`}
          data-testid="wish-search"
        />

        <select
          value={activeSort}
          onChange={(event) => {
            const [nextSort, nextOrder] = event.target.value.split(":");
            navigate({ sort: nextSort, order: nextOrder });
          }}
          aria-label="Sort by"
          className={controlClass}
          data-testid="wish-sort"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              navigate({
                status: undefined,
                q: undefined,
                sort: undefined,
                order: undefined,
              });
            }}
            className="rounded-full border border-line px-4 py-2.5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-text"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
