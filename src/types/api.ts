export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone?: string | null;
  website?: string | null;
  address?: Record<string, unknown> | null;
  company?: Record<string, unknown> | null;
}
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
export interface Project {
  id: number;
  title: string;
  description: string;
}
export interface Skill {
  id: number;
  name: string;
}
export interface Comment {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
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
