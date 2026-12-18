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
      toast.success(isBought ? "Moved back to Wanted" : "Marked as bought");
    } else {
      toast.error(result.message);
    }
  }

  async function confirmDelete() {
    setIsPending(true);
    const result = await deleteWish(wish.id);
    setIsPending(false);

    if (result.status === "ok") {
      toast.success("Wish deleted");
    } else {
      toast.error(result.message);
      setIsConfirmingDelete(false);
    }
  }

  if (isEditing) {
    return (
      <article className="rounded-2xl border border-line bg-surface/70 p-5">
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
      className="flex flex-col gap-4 rounded-2xl border border-line bg-surface/60 p-5 transition-colors hover:border-accent/35 hover:bg-surface"
      data-testid={`wish-item-${wish.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          className={`font-sans text-lg font-semibold not-italic text-text ${
            isBought ? "line-through opacity-60" : ""
          }`}
        >
          {wish.title}
        </h3>
        <span
          className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
            isBought
              ? "border-accent/30 bg-accent/10 text-accent"
              : "border-line bg-ink/40 text-muted"
          }`}
        >
          {WISH_STATUS_LABELS[wish.status]}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        {price && <span className="text-base font-semibold text-text">{price}</span>}
        {wish.priority != null && (
          <span
            title={`Priority ${wish.priority} of 5`}
            aria-label={`Priority ${wish.priority} of 5`}
          >
            <span className="text-accent">{"★".repeat(wish.priority)}</span>
            <span className="text-line">
              {"★".repeat(5 - wish.priority)}
            </span>
          </span>
        )}
        {date && <span>{date}</span>}
      </div>

      {wish.note && (
        <p className="text-sm leading-relaxed text-muted">{wish.note}</p>
      )}

      {wish.url && (
        <a
          href={wish.url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit text-sm text-accent underline-offset-4 hover:underline"
        >
          Open link ↗
        </a>
      )}

      {isConfirmingDelete ? (
        <div className="rounded-xl border border-red-400/30 bg-red-400/10 p-3">
          <p className="mb-3 text-sm text-text">Delete “{wish.title}”?</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={confirmDelete}
              disabled={isPending}
              className="rounded-full bg-red-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              data-testid={`wish-item-${wish.id}-delete-confirm`}
            >
              Yes, delete
            </button>
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isPending}
              className="rounded-full border border-line px-4 py-2 text-sm text-muted disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggleStatus}
            disabled={isPending}
            className="rounded-full border border-line px-4 py-2 text-sm text-text transition-colors hover:border-accent/50 hover:bg-accent/10 hover:text-accent disabled:opacity-50"
            data-testid={`wish-item-${wish.id}-status`}
          >
            {isBought ? "Move back to Wanted" : "Mark as bought"}
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            disabled={isPending}
            className="rounded-full border border-line px-4 py-2 text-sm text-muted transition-colors hover:border-accent/40 hover:text-text disabled:opacity-50"
            data-testid={`wish-item-${wish.id}-edit`}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            disabled={isPending}
            className="rounded-full border border-red-400/30 px-4 py-2 text-sm text-red-300 transition-colors hover:bg-red-400/10 disabled:opacity-50"
            data-testid={`wish-item-${wish.id}-delete`}
          >
            Delete
          </button>
        </div>
      )}
    </article>
  );
}
