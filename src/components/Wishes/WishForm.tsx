"use client";

import { useForm, type SubmitHandler } from "react-hook-form";
import toast from "react-hot-toast";
import { createWish, updateWish } from "@/app/actions/wishes";
import { normalizeWishUrl, WISH_DEFAULT_CURRENCY } from "@/lib/wishes";
import type { Wish } from "@/types/api";

interface WishFormValues {
  title: string;
  url: string;
  price: string;
  priority: string;
  note: string;
}

interface WishFormProps {
  /** When provided, the form is in edit mode. */
  wish?: Wish;
  /** Compact layout for inline editing inside a wish card. */
  compact?: boolean;
  onDone?: () => void;
  onCancel?: () => void;
}

const PRIORITY_OPTIONS = [5, 4, 3, 2, 1] as const;

const inputClass =
  "w-full rounded-xl border border-line bg-ink/50 px-3 py-2.5 text-sm text-text placeholder:text-muted/50 transition-colors focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30";

function toFormValues(wish?: Wish): WishFormValues {
  return {
    title: wish?.title ?? "",
    url: wish?.url ?? "",
    price: wish?.priceCents != null ? String(wish.priceCents / 100) : "",
    priority: wish?.priority != null ? String(wish.priority) : "3",
    note: wish?.note ?? "",
  };
}

export default function WishForm({
  wish,
  compact = false,
  onDone,
  onCancel,
}: WishFormProps) {
  const isEdit = Boolean(wish);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<WishFormValues>({ defaultValues: toFormValues(wish) });

  const onSubmit: SubmitHandler<WishFormValues> = async (values) => {
    const rawPrice = values.price.trim().replace(",", ".");
    const priceCents = rawPrice === "" ? null : Math.round(Number(rawPrice) * 100);

    if (
      priceCents !== null &&
      (!Number.isFinite(priceCents) || priceCents < 0)
    ) {
      setError("price", { message: "Enter a valid price" });
      return;
    }

    const input = {
      title: values.title.trim(),
      url: normalizeWishUrl(values.url),
      priceCents,
      currency: WISH_DEFAULT_CURRENCY,
      priority: values.priority ? Number(values.priority) : null,
      note: values.note.trim() || null,
    };

    const result = isEdit
      ? await updateWish(wish!.id, input)
      : await createWish(input);

    if (result.status === "error") {
      setError("root", { message: result.message });
      toast.error(result.message);
      return;
    }

    toast.success(isEdit ? "Wish updated" : "Added to your wishlist");
    reset(isEdit ? toFormValues(result.data) : toFormValues());
    onDone?.();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={
        compact
          ? "rounded-xl border border-line bg-ink/40 p-4"
          : "rounded-2xl border border-line bg-surface/70 p-5 md:p-6"
      }
      noValidate
    >
      {!compact && (
        <h2 className="mb-5 font-display text-2xl leading-tight text-text">
          Add a wish
        </h2>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1.5 md:col-span-2">
          <span className="text-xs uppercase tracking-[0.12em] text-muted">
            Title *
          </span>
          <input
            {...register("title", {
              required: "Enter a title",
              maxLength: { value: 120, message: "Maximum 120 characters" },
            })}
            placeholder="e.g. Mechanical keyboard"
            className={inputClass}
            data-testid="wish-form-title"
          />
          {errors.title && (
            <span className="text-sm text-red-400">{errors.title.message}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5 md:col-span-2">
          <span className="text-xs uppercase tracking-[0.12em] text-muted">
            Link
          </span>
          <input
            {...register("url", {
              validate: (value) =>
                !value.trim() ||
                /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(value.trim()) ||
                "Invalid link",
            })}
            placeholder="example.com/item"
            className={inputClass}
            data-testid="wish-form-url"
          />
          {errors.url && (
            <span className="text-sm text-red-400">{errors.url.message}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs uppercase tracking-[0.12em] text-muted">
            Price (UAH)
          </span>
          <input
            {...register("price", {
              validate: (value) => {
                const raw = value.trim().replace(",", ".");
                if (raw === "") return true;
                const parsed = Number(raw);
                return (
                  (Number.isFinite(parsed) && parsed >= 0) ||
                  "Enter a valid price"
                );
              },
            })}
            inputMode="decimal"
            placeholder="1999"
            className={inputClass}
            data-testid="wish-form-price"
          />
          {errors.price && (
            <span className="text-sm text-red-400">{errors.price.message}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs uppercase tracking-[0.12em] text-muted">
            How much I want it
          </span>
          <select
            {...register("priority")}
            className={inputClass}
            data-testid="wish-form-priority"
          >
            {PRIORITY_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value} of 5
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 md:col-span-2">
          <span className="text-xs uppercase tracking-[0.12em] text-muted">
            Note
          </span>
          <textarea
            {...register("note", {
              maxLength: { value: 1000, message: "Maximum 1000 characters" },
            })}
            rows={2}
            placeholder="Size, color, store link…"
            className={inputClass}
            data-testid="wish-form-note"
          />
          {errors.note && (
            <span className="text-sm text-red-400">{errors.note.message}</span>
          )}
        </label>
      </div>

      {errors.root && (
        <p className="mt-4 text-sm text-red-400">{errors.root.message}</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-[#b6e7cb] disabled:cursor-not-allowed disabled:opacity-50"
          data-testid="wish-form-submit"
        >
          {isSubmitting
            ? "Saving…"
            : isEdit
              ? "Save"
              : "Add wish"}
        </button>

        {isEdit && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-line px-5 py-2.5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-text"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
