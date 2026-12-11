"use server";

import { revalidatePath } from "next/cache";
import { apiDelete, apiPatch, apiPost } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/error-message";
import type { Wish, WishStatus } from "@/types/api";

export interface WishInput {
  title: string;
  url?: string | null;
  priceCents?: number | null;
  currency?: string | null;
  priority?: number | null;
  note?: string | null;
}

type WishActionResult =
  | { status: "ok"; data: Wish }
  | { status: "error"; message: string };
type SimpleActionResult =
  | { status: "ok" }
  | { status: "error"; message: string };

type WishPayload = {
  title: string;
  url?: string | null;
  priceCents?: number | null;
  currency?: string;
  priority?: number | null;
  note?: string | null;
};

/** На создании пустые поля просто не отправляем (бэкенд подставит defaults). */
function toCreatePayload(input: WishInput): WishPayload {
  const payload: WishPayload = { title: input.title.trim() };

  if (input.url != null) payload.url = input.url;
  if (input.priceCents != null) payload.priceCents = input.priceCents;
  if (input.currency) payload.currency = input.currency;
  if (input.priority != null) payload.priority = input.priority;
  if (input.note != null) payload.note = input.note;

  return payload;
}

/** На обновлении `null` — это команда очистить поле. */
function toUpdatePayload(input: WishInput): WishPayload {
  return {
    title: input.title.trim(),
    url: input.url ?? null,
    priceCents: input.priceCents ?? null,
    currency: input.currency ?? "UAH",
    priority: input.priority ?? null,
    note: input.note ?? null,
  };
}

export async function createWish(input: WishInput): Promise<WishActionResult> {
  const title = input.title?.trim();

  if (!title) {
    return { status: "error", message: "Название обязательно" };
  }

  try {
    const data = await apiPost<Wish>("/wishes", toCreatePayload({ ...input, title }));
    revalidatePath("/wishes");
    return { status: "ok", data };
  } catch (error) {
    return { status: "error", message: getApiErrorMessage(error) };
  }
}

export async function updateWish(
  id: number,
  input: WishInput,
): Promise<WishActionResult> {
  const title = input.title?.trim();

  if (!title) {
    return { status: "error", message: "Название обязательно" };
  }

  try {
    const data = await apiPatch<Wish>(
      `/wishes/${id}`,
      toUpdatePayload({ ...input, title }),
    );
    revalidatePath("/wishes");
    return { status: "ok", data };
  } catch (error) {
    return { status: "error", message: getApiErrorMessage(error) };
  }
}

export async function setWishStatus(
  id: number,
  status: WishStatus,
): Promise<WishActionResult> {
  if (status !== "wanted" && status !== "bought") {
    return { status: "error", message: "Некорректный статус" };
  }

  try {
    const data = await apiPatch<Wish>(`/wishes/${id}`, { status });
    revalidatePath("/wishes");
    return { status: "ok", data };
  } catch (error) {
    return { status: "error", message: getApiErrorMessage(error) };
  }
}

export async function deleteWish(id: number): Promise<SimpleActionResult> {
  try {
    await apiDelete(`/wishes/${id}`);
    revalidatePath("/wishes");
    return { status: "ok" };
  } catch (error) {
    return { status: "error", message: getApiErrorMessage(error) };
  }
}
