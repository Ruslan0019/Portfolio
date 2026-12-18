export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
export type WishStatus = "wanted" | "bought";

export type WishSort = "createdAt" | "priceCents" | "priority";

export type SortOrder = "asc" | "desc";

export interface Wish {
  id: number;
  title: string;
  url: string | null;
  priceCents: number | null;
  currency: string;
  priority: number | null;
  status: WishStatus;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}
