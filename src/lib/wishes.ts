import type { WishStatus } from "@/types/api";

export const WISH_STATUS_LABELS: Record<WishStatus, string> = {
  wanted: "Wanted",
  bought: "Bought",
};

export const WISH_DEFAULT_CURRENCY = "UAH";

/** Prices come from the backend in cents — render them as money. */
export function formatWishPrice(
  priceCents: number | null,
  currency = WISH_DEFAULT_CURRENCY,
): string | null {
  if (priceCents === null || priceCents === undefined) {
    return null;
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      // narrowSymbol keeps the same output on Node and Chromium, avoiding
      // hydration mismatches between currency representations.
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 2,
    }).format(priceCents / 100);
  } catch {
    return `${(priceCents / 100).toFixed(2)} ${currency}`;
  }
}

/** Users may enter "example.com" — add a protocol when it is missing. */
export function normalizeWishUrl(raw?: string | null): string | null {
  const value = raw?.trim();

  if (!value) {
    return null;
  }

  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

/** "1 wish", "2 wishes", etc. */
export function wishCountLabel(count: number): string {
  return count === 1 ? "1 wish" : `${count} wishes`;
}

/** "Dec 10, 2026" without throwing on invalid dates. */
export function formatWishDate(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
