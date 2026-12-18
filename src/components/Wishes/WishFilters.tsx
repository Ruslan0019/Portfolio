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
  { value: "all", label: "Все" },
  { value: "wanted", label: "Хочу" },
  { value: "bought", label: "Куплено" },
];

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Сначала новые" },
  { value: "createdAt:asc", label: "Сначала старые" },
  { value: "priceCents:asc", label: "Цена: по возрастанию" },
  { value: "priceCents:desc", label: "Цена: по убыванию" },
  { value: "priority:desc", label: "Сначала важные" },
] as const;

const controlClass =
  "rounded-lg border border-border bg-[#2F3634] px-3 py-2 text-text placeholder:text-textIcon/50 focus:border-textIcon focus:outline-none";

export default function WishFilters({ status, q, sort, order }: WishFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(q);
  const [isPending, startTransition] = useTransition();
  const isFirstRender = useRef(true);

  // Актуальные query-параметры для отложенного поиска (debounce).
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
    // search — единственный триггер; navigate пересоздаётся каждый рендер.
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
        aria-label="Фильтр по статусу"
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
              className={`rounded-lg px-4 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-text font-medium text-darkGray"
                  : "border border-border text-textIcon hover:opacity-80"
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
          placeholder="Поиск по названию…"
          aria-label="Поиск по названию"
          className={`${controlClass} flex-1`}
          data-testid="wish-search"
        />

        <select
          value={activeSort}
          onChange={(event) => {
            const [nextSort, nextOrder] = event.target.value.split(":");
            navigate({ sort: nextSort, order: nextOrder });
          }}
          aria-label="Сортировка"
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
            className="rounded-lg border border-border px-4 py-2 text-sm text-textIcon hover:opacity-80"
          >
            Сбросить
          </button>
        )}
      </div>
    </div>
  );
}
