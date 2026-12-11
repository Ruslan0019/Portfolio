import { ApiError } from "@/lib/api";

/**
 * Превращает ошибку API в человекочитаемое сообщение.
 * Используется в Server Actions, чтобы не дублировать разбор payload.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Не удалось выполнить запрос",
): string {
  if (error instanceof ApiError) {
    const payload = error.payload as { message?: string | string[] } | null;

    if (Array.isArray(payload?.message)) {
      return payload.message.join(", ");
    }

    return payload?.message ?? fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Сеть недоступна, попробуйте ещё раз";
}
