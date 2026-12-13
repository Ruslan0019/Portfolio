import type {
  ChatHistory,
  ChatMessage,
  ChatStreamEvent,
  SendChatResult,
} from "@/types/ai";

/** Совпадает с `CHAT_MAX_INPUT_CHARS` на бэкенде. */
export const CHAT_MAX_INPUT_CHARS = 4000;

/** Ключ localStorage для восстановления последней беседы. */
export const CHAT_STORAGE_KEY = "portfolio:ai-chat:conversationId";

interface ChatApiErrorInit {
  code: string;
  statusCode?: number;
  message?: string;
  retryAfterSeconds?: number;
  retryable?: boolean;
}

const NON_RETRYABLE_CODES = new Set([
  "CONFIG_ERROR",
  "VALIDATION_FAILED",
  "AI_NOT_CONFIGURED",
]);

/** Ошибка API с машинным кодом — по нему выбираем текст и поведение UI. */
export class ChatApiError extends Error {
  readonly code: string;
  readonly statusCode?: number;
  readonly retryAfterSeconds?: number;
  readonly retryable: boolean;

  constructor(init: ChatApiErrorInit) {
    super(init.message ?? init.code);
    this.name = "ChatApiError";
    this.code = init.code;
    this.statusCode = init.statusCode;
    this.retryAfterSeconds = init.retryAfterSeconds;
    this.retryable = init.retryable ?? !NON_RETRYABLE_CODES.has(init.code);
  }
}

export interface ChatStreamHandlers {
  onMeta: (payload: {
    conversationId: string;
    userMessage: ChatMessage;
  }) => void;
  onDelta: (text: string) => void;
  onDone: (assistantMessage: ChatMessage | null) => void;
}

export interface SendChatInput {
  conversationId?: string;
  message: string;
  /** Идемпотентный ключ: при повторе передаём то же значение. */
  clientMessageId: string;
}

/**
 * База бэкенда без `/api`.
 *
 * По ТЗ используется NEXT_PUBLIC_API_URL, но проект уже живёт на
 * NEXT_PUBLIC_API_BASE_URL (обычно `http://localhost:3002/api`), поэтому
 * поддерживаем оба варианта и аккуратно срезаем хвост `/api`.
 */
export function getChatApiBase(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (!configured) {
    throw new ChatApiError({
      code: "CONFIG_ERROR",
      message:
        "Не задан адрес API. Добавьте NEXT_PUBLIC_API_URL (например, http://localhost:3002) в .env.local и перезапустите фронтенд.",
      retryable: false,
    });
  }

  return configured.replace(/\/+$/, "").replace(/\/api$/, "");
}

function aiUrl(path: string): string {
  return `${getChatApiBase()}/api/ai${path}`;
}

/** Человекочитаемый текст для плашки ошибки. */
export function chatErrorMessage(error: unknown): string {
  if (!(error instanceof ChatApiError)) {
    return "Не удалось получить ответ. Проверьте подключение и попробуйте ещё раз.";
  }

  switch (error.code) {
    case "CONFIG_ERROR":
      return error.message;
    case "VALIDATION_FAILED":
      return "Сообщение не прошло проверку. Проверьте длину текста и попробуйте ещё раз.";
    case "CONVERSATION_NOT_FOUND":
      return "Эта беседа не найдена на сервере. Следующая отправка начнёт новый диалог.";
    case "CHAT_BUSY":
      return "Предыдущий ответ ещё формируется. Подождите пару секунд и повторите.";
    case "AI_BLOCKED":
      return "Ответ заблокирован фильтрами безопасности. Попробуйте переформулировать вопрос.";
    case "AI_RATE_LIMITED":
      return error.retryAfterSeconds
        ? `Слишком много запросов. Повторить можно через ${error.retryAfterSeconds} с.`
        : "Слишком много запросов к AI. Подождите немного и повторите.";
    case "AI_UPSTREAM_FAILED":
      return "AI-сервис временно недоступен. Попробуйте ещё раз чуть позже.";
    case "AI_NOT_CONFIGURED":
      return "AI-сервис не настроен на сервере. Сообщите об этом администратору сайта.";
    case "AI_TIMEOUT":
      return "AI-сервис не ответил вовремя. Попробуйте ещё раз.";
    case "STREAM_INTERRUPTED":
      return "Соединение прервалось. Уже полученный текст сохранён в сообщении.";
    case "NETWORK_ERROR":
      return "Не удалось связаться с сервером. Проверьте подключение и повторите.";
    case "HTTP_ERROR":
      return "Сервер вернул ошибку. Попробуйте повторить запрос.";
    default:
      return "Не удалось получить ответ. Попробуйте ещё раз.";
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

/** UUID v4 для `clientMessageId`; бэкенд валидирует формат через @IsUUID. */
export function createClientMessageId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);

  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

export async function fetchChatHistory(
  conversationId: string,
  signal?: AbortSignal,
): Promise<ChatHistory> {
  let response: Response;

  try {
    response = await fetch(
      aiUrl(`/chat/${encodeURIComponent(conversationId)}`),
      {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal,
      },
    );
  } catch (error) {
    throw networkError(error);
  }

  if (!response.ok) {
    throw await readErrorResponse(response);
  }

  return (await response.json()) as ChatHistory;
}

/**
 * Отправляет сообщение через SSE с фолбэком на нестримовый эндпоинт.
 * 429/409 не повторяем через второй эндпоинт: это лишний хит лимита/блокировки.
 */
export async function streamChat(
  input: SendChatInput,
  handlers: ChatStreamHandlers,
  signal: AbortSignal,
): Promise<void> {
  let response: Response;

  try {
    response = await fetch(aiUrl("/chat/stream"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(input),
      cache: "no-store",
      signal,
    });
  } catch (error) {
    throw networkError(error);
  }

  if (!response.ok || !response.body) {
    const error = await readErrorResponse(response);

    if (
      response.status === 429 ||
      response.status === 409 ||
      error.code === "AI_RATE_LIMITED" ||
      error.code === "CHAT_BUSY"
    ) {
      throw error;
    }

    // Бэкенд не отдал поток (или упал до заголовков) — добираем обычным POST.
    await sendWithoutStream(input, handlers, signal);
    return;
  }

  await consumeStream(response.body, handlers, signal);
}

export async function sendWithoutStream(
  input: SendChatInput,
  handlers: ChatStreamHandlers,
  signal: AbortSignal,
): Promise<void> {
  let response: Response;

  try {
    response = await fetch(aiUrl("/chat"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(input),
      cache: "no-store",
      signal,
    });
  } catch (error) {
    throw networkError(error);
  }

  if (!response.ok) {
    throw await readErrorResponse(response);
  }

  const data = (await response.json()) as SendChatResult;

  handlers.onMeta({
    conversationId: data.conversationId,
    userMessage: data.userMessage,
  });

  if (data.assistantMessage) {
    handlers.onDelta(data.assistantMessage.content);
  }

  handlers.onDone(data.assistantMessage);
}

async function consumeStream(
  body: ReadableStream<Uint8Array>,
  handlers: ChatStreamHandlers,
  signal: AbortSignal,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finished = false;

  try {
    while (!finished) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const frame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);

        const event = parseFrame(frame);
        if (event && applyEvent(event, handlers)) {
          finished = true;
          break;
        }

        boundary = buffer.indexOf("\n\n");
      }
    }

    if (!finished) {
      buffer += decoder.decode();

      if (buffer.trim()) {
        const event = parseFrame(buffer);
        if (event) {
          finished = applyEvent(event, handlers);
        }
      }
    }
  } finally {
    void reader.cancel().catch(() => undefined);
  }

  if (finished) return;

  if (signal.aborted) {
    throw new DOMException("The operation was aborted.", "AbortError");
  }

  throw new ChatApiError({
    code: "STREAM_INTERRUPTED",
    message: "The stream ended before the answer was complete.",
  });
}

function parseFrame(frame: string): ChatStreamEvent | null {
  const dataLines: string[] = [];

  for (const line of frame.split(/\r?\n/)) {
    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).replace(/^ /, ""));
    }
  }

  if (dataLines.length === 0) return null;

  try {
    return JSON.parse(dataLines.join("\n")) as ChatStreamEvent;
  } catch {
    return null;
  }
}

/** Возвращает `true`, если поток завершён событием `done`. */
function applyEvent(
  event: ChatStreamEvent,
  handlers: ChatStreamHandlers,
): boolean {
  switch (event.type) {
    case "meta":
      handlers.onMeta({
        conversationId: event.conversationId,
        userMessage: event.userMessage,
      });
      return false;
    case "delta":
      if (typeof event.text === "string" && event.text.length > 0) {
        handlers.onDelta(event.text);
      }
      return false;
    case "done":
      handlers.onDone(event.assistantMessage ?? null);
      return true;
    case "error":
      throw new ChatApiError({
        code:
          typeof event.code === "string" ? event.code : "AI_UPSTREAM_FAILED",
        statusCode:
          typeof event.statusCode === "number" ? event.statusCode : undefined,
        message:
          typeof event.message === "string" ? event.message : undefined,
      });
    default:
      return false;
  }
}

async function readErrorResponse(response: Response): Promise<ChatApiError> {
  let payload: unknown = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  const data =
    typeof payload === "object" && payload !== null
      ? (payload as {
          code?: unknown;
          message?: unknown;
          statusCode?: unknown;
        })
      : null;

  const code =
    typeof data?.code === "string"
      ? data.code
      : codeFromStatus(response.status);
  const payloadMessage =
    typeof data?.message === "string" ? data.message : undefined;
  const retryAfterSeconds =
    parseRetryAfter(response.headers.get("Retry-After")) ??
    parseRetryAfterMessage(payloadMessage) ??
    (code === "AI_RATE_LIMITED" ? 30 : undefined);

  return new ChatApiError({
    code,
    statusCode:
      typeof data?.statusCode === "number"
        ? data.statusCode
        : response.status,
    message: payloadMessage,
    retryAfterSeconds,
  });
}

function codeFromStatus(status: number): string {
  if (status === 400) return "VALIDATION_FAILED";
  if (status === 404) return "CONVERSATION_NOT_FOUND";
  if (status === 409) return "CHAT_BUSY";
  if (status === 429) return "AI_RATE_LIMITED";
  if (status === 504) return "AI_TIMEOUT";
  if (status >= 500) return "AI_UPSTREAM_FAILED";
  return "HTTP_ERROR";
}

function parseRetryAfter(header: string | null): number | undefined {
  if (!header) return undefined;

  const seconds = Number(header);
  if (Number.isFinite(seconds)) {
    return Math.max(1, Math.ceil(seconds));
  }

  const date = Date.parse(header);
  if (!Number.isNaN(date)) {
    return Math.max(1, Math.ceil((date - Date.now()) / 1000));
  }

  return undefined;
}

/**
 * Заголовок Retry-After недоступен из JS на другом origin, если бэкенд не
 * добавил его в Access-Control-Expose-Headers. Бэкенд дублирует секунды в
 * тексте ошибки ("Retry in 12s"), поэтому пробуем достать их оттуда.
 */
function parseRetryAfterMessage(message?: string): number | undefined {
  if (!message) return undefined;

  const match = /retry(?:\s+in|-?after)[:\s]+(\d+)/i.exec(message);
  if (!match) return undefined;

  const seconds = Number(match[1]);
  return Number.isFinite(seconds) && seconds > 0
    ? Math.max(1, Math.ceil(seconds))
    : undefined;
}

function networkError(error: unknown): Error {
  if (error instanceof ChatApiError) return error;
  if (isAbortError(error)) return error as Error;

  return new ChatApiError({
    code: "NETWORK_ERROR",
    message: error instanceof Error ? error.message : undefined,
  });
}
