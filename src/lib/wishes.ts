import type { WishStatus } from "@/types/api";

export const WISH_STATUS_LABELS: Record<WishStatus, string> = {
  wanted: "Хочу",
  bought: "Куплено",
};

export const WISH_DEFAULT_CURRENCY = "UAH";

/** Цены приходят с бэкенда в копейках/центах — показываем их как деньги. */
export function formatWishPrice(
  priceCents: number | null,
  currency = WISH_DEFAULT_CURRENCY,
): string | null {
  if (priceCents === null || priceCents === undefined) {
    return null;
  }

  try {
    return new Intl.NumberFormat("uk-UA", {
      style: "currency",
      currency,
      // narrowSymbol даёт "₴" и на сервере, и в браузере. Без него Node
      // и Chromium подставляют разные варианты ("₴" vs "грн"), из-за чего
      // при гидратации возникает несовпадение текста.
      currencyDisplay: "narrowSymbol",
      maximumFractionDigits: 2,
    }).format(priceCents / 100);
  } catch {
    return `${(priceCents / 100).toFixed(2)} ${currency}`;
  }
}

/** Пользователь может ввести «example.com» — добавляем протокол. */
export function normalizeWishUrl(raw?: string | null): string | null {
  const value = raw?.trim();

  if (!value) {
    return null;
  }

  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

/** «1 хотелка / 2 хотелки / 5 хотелок». */
export function wishCountLabel(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return `${count} хотелка`;
  }

  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} хотелки`;
  }

  return `${count} хотелок`;
}

/** «10.12.2026, 15:30» без падений на некорректной дате. */
export function formatWishDate(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}
