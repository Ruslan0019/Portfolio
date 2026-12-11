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
  /** Если передан — форма работает в режиме редактирования. */
  wish?: Wish;
  /** Компактный вид для inline-редактирования внутри карточки. */
  compact?: boolean;
  onDone?: () => void;
  onCancel?: () => void;
}

const PRIORITY_OPTIONS = [5, 4, 3, 2, 1] as const;

const inputClass =
  "w-full rounded-lg border border-border bg-[#2F3634] px-3 py-2 text-text placeholder:text-textIcon/50 focus:border-textIcon focus:outline-none";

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
      setError("price", { message: "Введите корректную цену" });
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

    toast.success(isEdit ? "Хотелка обновлена" : "Добавлено в вишлист");
    reset(isEdit ? toFormValues(result.data) : toFormValues());
    onDone?.();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={
        compact
          ? "rounded-xl border border-border bg-black/20 p-4"
          : "rounded-2xl border border-border bg-[#272D2B] p-5 md:p-6"
      }
      noValidate
    >
      {!compact && (
        <h2 className="mb-4 text-xl font-bold text-text">Добавить хотелку</h2>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-sm text-textIcon">Название *</span>
          <input
            {...register("title", {
              required: "Введите название",
              maxLength: { value: 120, message: "Максимум 120 символов" },
            })}
            placeholder="Например, синее платье"
            className={inputClass}
            data-testid="wish-form-title"
          />
          {errors.title && (
            <span className="text-sm text-red-400">{errors.title.message}</span>
          )}
        </label>

        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-sm text-textIcon">Ссылка</span>
          <input
            {...register("url", {
              validate: (value) =>
                !value.trim() ||
                /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(value.trim()) ||
                "Некорректная ссылка",
            })}
            placeholder="example.com/item"
            className={inputClass}
            data-testid="wish-form-url"
          />
          {errors.url && (
            <span className="text-sm text-red-400">{errors.url.message}</span>
          )}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm text-textIcon">Цена, ₴</span>
          <input
            {...register("price", {
              validate: (value) => {
                const raw = value.trim().replace(",", ".");
                if (raw === "") return true;
                const parsed = Number(raw);
                return (
                  (Number.isFinite(parsed) && parsed >= 0) ||
                  "Введите корректную цену"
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

        <label className="flex flex-col gap-1">
          <span className="text-sm text-textIcon">Насколько хочу</span>
          <select
            {...register("priority")}
            className={inputClass}
            data-testid="wish-form-priority"
          >
            {PRIORITY_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value} из 5
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-sm text-textIcon">Заметка</span>
          <textarea
            {...register("note", {
              maxLength: { value: 1000, message: "Максимум 1000 символов" },
            })}
            rows={2}
            placeholder="Размер, цвет, ссылка на магазин…"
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

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-text px-5 py-2 font-medium text-darkGray transition-opacity hover:opacity-85 disabled:opacity-50"
          data-testid="wish-form-submit"
        >
          {isSubmitting
            ? "Сохраняем…"
            : isEdit
              ? "Сохранить"
              : "Добавить"}
        </button>

        {isEdit && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border px-5 py-2 text-textIcon hover:opacity-80"
          >
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
