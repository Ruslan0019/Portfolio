"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { deleteWish, setWishStatus } from "@/app/actions/wishes";
import WishForm from "@/components/Wishes/WishForm";
import {
  formatWishDate,
  formatWishPrice,
  WISH_STATUS_LABELS,
} from "@/lib/wishes";
import type { Wish } from "@/types/api";

interface WishItemProps {
  wish: Wish;
}

export default function WishItem({ wish }: WishItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const isBought = wish.status === "bought";
  const price = formatWishPrice(wish.priceCents, wish.currency);
  const date = formatWishDate(wish.createdAt);

  async function toggleStatus() {
    setIsPending(true);
    const result = await setWishStatus(wish.id, isBought ? "wanted" : "bought");
    setIsPending(false);

    if (result.status === "ok") {
      toast.success(isBought ? "Вернули в «Хочу»" : "Отмечено как купленное");
    } else {
      toast.error(result.message);
    }
  }

  async function confirmDelete() {
    setIsPending(true);
    const result = await deleteWish(wish.id);
    setIsPending(false);

    if (result.status === "ok") {
      toast.success("Хотелка удалена");
    } else {
      toast.error(result.message);
      setIsConfirmingDelete(false);
    }
  }

  if (isEditing) {
    return (
      <article className="rounded-2xl border border-border bg-[#272D2B] p-5">
        <WishForm
          wish={wish}
          compact
          onDone={() => setIsEditing(false)}
          onCancel={() => setIsEditing(false)}
        />
      </article>
    );
  }

  return (
    <article
      className="flex flex-col gap-4 rounded-2xl border border-border bg-[#272D2B] p-5 transition-colors hover:border-textIcon/40"
      data-testid={`wish-item-${wish.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          className={`text-lg font-semibold text-text ${
            isBought ? "line-through opacity-60" : ""
          }`}
        >
          {wish.title}
        </h3>
        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs ${
            isBought
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-border bg-black/20 text-textIcon"
          }`}
        >
          {WISH_STATUS_LABELS[wish.status]}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-textIcon">
        {price && <span className="text-base font-semibold text-text">{price}</span>}
        {wish.priority != null && (
          <span
            title={`Приоритет ${wish.priority} из 5`}
            aria-label={`Приоритет ${wish.priority} из 5`}
          >
            <span className="text-amber-300">
              {"★".repeat(wish.priority)}
            </span>
            <span className="text-textIcon/30">
              {"★".repeat(5 - wish.priority)}
            </span>
          </span>
        )}
        {date && <span>{date}</span>}
      </div>

      {wish.note && <p className="text-sm text-textIcon">{wish.note}</p>}

      {wish.url && (
        <a
          href={wish.url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit text-sm text-cyan-400 hover:underline"
        >
          Открыть ссылку ↗
        </a>
      )}

      {isConfirmingDelete ? (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3">
          <p className="mb-3 text-sm text-text">Удалить «{wish.title}»?</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={confirmDelete}
              disabled={isPending}
              className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              data-testid={`wish-item-${wish.id}-delete-confirm`}
            >
              Да, удалить
            </button>
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isPending}
              className="rounded-lg border border-border px-4 py-2 text-sm text-textIcon disabled:opacity-50"
            >
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggleStatus}
            disabled={isPending}
            className="rounded-lg border border-border px-4 py-2 text-sm text-text transition-colors hover:border-emerald-500/60 hover:text-emerald-300 disabled:opacity-50"
            data-testid={`wish-item-${wish.id}-status`}
          >
            {isBought ? "Вернуть в «Хочу»" : "Куплено"}
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            disabled={isPending}
            className="rounded-lg border border-border px-4 py-2 text-sm text-textIcon hover:opacity-80 disabled:opacity-50"
            data-testid={`wish-item-${wish.id}-edit`}
          >
            Изменить
          </button>
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            disabled={isPending}
            className="rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-50"
            data-testid={`wish-item-${wish.id}-delete`}
          >
            Удалить
          </button>
        </div>
      )}
    </article>
  );
}
