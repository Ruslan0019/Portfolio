import type {
  AiModelInfo,
  AiModelsResponse,
  ChatHistory,
  ChatMessage,
  ChatStreamEvent,
  ChatToolEvent,
  ModelAttempt,
  SendChatResult,
} from "@/types/ai";

/** Matches `CHAT_MAX_INPUT_CHARS` on the backend. */
export const CHAT_MAX_INPUT_CHARS = 4000;

/** localStorage key for restoring the preferred chat model. */
export const CHAT_MODEL_STORAGE_KEY = "portfolio:ai-chat:model";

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

/** API error with a machine-readable code — drives UI text and behavior. */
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
  /** Called before each model attempt, including live failover switches. */
  onModel: (attempt: ModelAttempt) => void;
  onDelta: (text: string) => void;
  /** Live tool lifecycle (searching the web, reading pages, ...). */
  onTool?: (event: ChatToolEvent) => void;
  onDone: (assistantMessage: ChatMessage | null) => void;
}

export interface SendChatInput {
  conversationId?: string;
  message: string;
  /** Idempotency key: resend with the same value on retry. */
  clientMessageId: string;
  /** Preferred catalog model key; omitted = backend default. */
  model?: string;
}

/**
 * Backend base URL without `/api`.
 *
 * The spec calls for NEXT_PUBLIC_API_URL, but the project already uses
 * NEXT_PUBLIC_API_BASE_URL (usually `http://localhost:3002/api`), so both are
 * supported and any trailing `/api` is stripped.
 */
function getChatApiBase(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (!configured) {
    throw new ChatApiError({
      code: "CONFIG_ERROR",
      message:
        "API URL is not configured. Add NEXT_PUBLIC_API_URL (for example, http://localhost:3002) to .env.local and restart the frontend.",
      retryable: false,
    });
  }

  return configured.replace(/\/+$/, "").replace(/\/api$/, "");
}

function aiUrl(path: string): string {
  return `${getChatApiBase()}/api/ai${path}`;
}

/** Formats a retry delay: `45s`, `5m 10s`, `20h 21m`, `1d 4h`. */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.ceil(totalSeconds));

  if (seconds < 60) return `${seconds}s`;

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (days > 0) return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;

  return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`;
}

/** Human-readable text for the error banner. */
export function chatErrorMessage(error: unknown): string {
  if (!(error instanceof ChatApiError)) {
    return "Could not get a response. Check your connection and try again.";
  }

  switch (error.code) {
    case "CONFIG_ERROR":
      return error.message;
    case "VALIDATION_FAILED":
      return "The message did not pass validation. Check the text length and try again.";
    case "CONVERSATION_NOT_FOUND":
      return "This conversation was not found on the server. The next message will start a new chat.";
    case "CHAT_BUSY":
      return "The previous answer is still being generated. Wait a few seconds and try again.";
    case "AI_BLOCKED":
      return "The answer was blocked by safety filters. Try rephrasing your question.";
    case "AI_RATE_LIMITED":
      return error.retryAfterSeconds
        ? `Too many requests. Try again in ${formatDuration(error.retryAfterSeconds)}.`
        : "Too many AI requests. Wait a moment and try again.";
    case "AI_QUOTA_EXHAUSTED":
      return error.retryAfterSeconds
        ? `All AI models have reached their usage limits. Try again in ${formatDuration(error.retryAfterSeconds)}.`
        : "All AI models have reached their usage limits. Try again later.";
    case "AI_UPSTREAM_FAILED":
      return "The AI service is temporarily unavailable. Try again a bit later.";
    case "AI_NOT_CONFIGURED":
      return "The AI service is not configured on the server. Let the site administrator know.";
    case "AI_TIMEOUT":
      return "The AI service did not respond in time. Try again.";
    case "STREAM_INTERRUPTED":
      return "The connection was interrupted. The partial answer was kept in the message.";
    case "NETWORK_ERROR":
      return "Could not reach the server. Check your connection and try again.";
    case "HTTP_ERROR":
      return "The server returned an error. Try sending the request again.";
    default:
      return "Could not get a response. Please try again.";
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

/** UUID v4 for `clientMessageId`; the backend validates the format with @IsUUID. */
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

export interface ConversationItem {
  id: string;
  title: string;
  preview: string;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
}

/** Fetches the list of recent conversations for the sidebar. */
export async function fetchConversationsList(
  limit = 50,
  signal?: AbortSignal,
): Promise<ConversationItem[]> {
  let response: Response;

  try {
    response = await fetch(
      `${getChatApiBase()}/api/ai/conversations?limit=${limit}`,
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

  const data = (await response.json()) as { items?: ConversationItem[] };

  return Array.isArray(data.items) ? data.items : [];
}

/** Fetches the catalog of available models (providers without keys are omitted). */
export async function fetchAiModels(
  signal?: AbortSignal,
): Promise<AiModelsResponse> {
  let response: Response;

  try {
    response = await fetch(aiUrl("/models"), {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal,
    });
  } catch (error) {
    throw networkError(error);
  }

  if (!response.ok) {
    throw await readErrorResponse(response);
  }

  const data = (await response.json()) as Partial<AiModelsResponse>;

  return {
    defaultModel:
      typeof data.defaultModel === "string" ? data.defaultModel : null,
    models: Array.isArray(data.models) ? data.models : [],
  };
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
 * Sends a message via SSE with a fallback to the non-streaming endpoint.
 * 429/409 are not retried through the second endpoint: that would waste
 * rate-limit or lockout budget.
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
      error.code === "AI_QUOTA_EXHAUSTED" ||
      error.code === "AI_NOT_CONFIGURED" ||
      error.code === "CHAT_BUSY"
    ) {
      throw error;
    }

    // The backend did not stream (or failed before headers) — fall back to plain POST.
    await sendWithoutStream(input, handlers, signal);
    return;
  }

  await consumeStream(response.body, handlers, signal);
}

async function sendWithoutStream(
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

  if (data.model) {
    handlers.onModel({
      model: data.model,
      fallback: Boolean(input.model && input.model !== data.model.key),
    });
  }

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

/** Returns `true` when the stream finished with a `done` event. */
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
    case "model": {
      const model: AiModelInfo = {
        key: event.modelKey,
        provider: event.provider,
        modelId: event.modelId,
        label: event.modelLabel || event.modelKey,
      };
      handlers.onModel({ model, fallback: Boolean(event.fallback) });
      return false;
    }
    case "delta":
      if (typeof event.text === "string" && event.text.length > 0) {
        handlers.onDelta(event.text);
      }
      return false;
    case "tool":
      if (
        typeof event.name === "string" &&
        (event.status === "start" || event.status === "end")
      ) {
        handlers.onTool?.({
          name: event.name,
          status: event.status,
          ok: typeof event.ok === "boolean" ? event.ok : undefined,
        });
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
        retryAfterSeconds:
          typeof event.retryAfterSeconds === "number"
            ? event.retryAfterSeconds
            : undefined,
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
          retryAfterSeconds?: unknown;
        })
      : null;

  const code =
    typeof data?.code === "string"
      ? data.code
      : codeFromStatus(response.status);
  const payloadMessage =
    typeof data?.message === "string" ? data.message : undefined;
  const bodyRetryAfterSeconds =
    typeof data?.retryAfterSeconds === "number" &&
    Number.isFinite(data.retryAfterSeconds) &&
    data.retryAfterSeconds > 0
      ? Math.max(1, Math.ceil(data.retryAfterSeconds))
      : undefined;
  const retryAfterSeconds =
    bodyRetryAfterSeconds ??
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
 * The Retry-After header is not readable from JS on another origin unless the
 * backend exposes it via Access-Control-Expose-Headers. The backend repeats
 * the seconds in the error text ("Retry in 12s"), so try to extract them there.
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
