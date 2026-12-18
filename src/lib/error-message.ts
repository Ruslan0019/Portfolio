import { ApiError } from "@/lib/api";

/**
 * Turns an API error into a human-readable message.
 * Used by Server Actions so payload parsing stays in one place.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Could not complete the request",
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

  return "Network unavailable — please try again";
}
