/** Roles of messages returned by the backend (`/api/ai/chat`). */
export type ChatRole = "user" | "assistant";

/** A web source attached to an assistant answer. */
export interface ChatSource {
  title: string;
  url: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** `false` when the answer was cut off and stored partially on the backend. */
  complete: boolean;
  /** Web sources used for an assistant answer; empty/omitted for plain answers. */
  sources?: ChatSource[];
  createdAt: string;
}

export type ChatToolStatus = "start" | "end";

export interface ChatToolEvent {
  name: string;
  status: ChatToolStatus;
  /** Only present on `end`; false when the tool execution failed. */
  ok?: boolean;
}

/** Message with client-side flags for streaming and optimistic sending. */
export interface ChatUiMessage extends ChatMessage {
  /** Text is still streaming — show a cursor/indicator. */
  streaming?: boolean;
  /** User message was sent, but the server has not confirmed it yet. */
  pending?: boolean;
}

export interface ChatHistory {
  conversationId: string;
  messages: ChatMessage[];
}

export type AiProvider = "google" | "openrouter";

export interface AiModelInfo {
  /** Opaque id: `${provider}:${modelId}`. */
  key: string;
  provider: AiProvider;
  modelId: string;
  label: string;
  description?: string;
}

export interface AiModelsResponse {
  defaultModel: string | null;
  models: AiModelInfo[];
}

export interface ModelAttempt {
  model: AiModelInfo;
  /** True when the backend switched away from the requested/default model. */
  fallback: boolean;
}

export interface SendChatResult {
  conversationId: string;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage | null;
  /** Model that produced the answer; null for an idempotent replay. */
  model: AiModelInfo | null;
  /** Analytics metadata for the answer; null for an idempotent replay. */
  analytics?: ChatAnalytics | null;
}

/** Telemetry captured for a single chat answer. */
export interface ChatAnalytics {
  attemptCount: number;
  fallback: boolean;
  toolCalls: number;
  toolNames: string[];
  finishReason: string | null;
  promptTokens: number | null;
  completionTokens: number | null;
  totalTokens: number | null;
  /** Milliseconds from request start to the first visible streamed token. */
  firstTokenMs: number | null;
  latencyMs: number;
  inputChars: number;
  outputChars: number;
  startedAt: string;
  finishedAt: string;
}

export type AiRequestKind = "chat" | "review" | "ping";
export type AiRequestStatus = "ok" | "error" | "aborted";

/** A persisted row from the public `ai_request_logs` API. */
export interface AiRequestLog {
  id: string;
  kind: AiRequestKind;
  requestedModelKey: string | null;
  modelKey: string | null;
  provider: string | null;
  modelId: string | null;
  modelLabel: string | null;
  fallbackUsed: boolean;
  attemptCount: number;
  status: AiRequestStatus;
  errorCode: string | null;
  statusCode: number | null;
  firstTokenMs: number | null;
  latencyMs: number;
  startedAt: string;
  finishedAt: string;
  inputChars: number;
  outputChars: number;
  historyMessages: number | null;
  promptTokens: number | null;
  completionTokens: number | null;
  totalTokens: number | null;
  finishReason: string | null;
  toolCalls: number;
  toolNames: string[] | null;
  streamed: boolean;
  createdAt: string;
}

export interface AiSummaryMetrics {
  total: number;
  success: number;
  error: number;
  aborted: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  avgFirstTokenMs: number | null;
  p95FirstTokenMs: number | null;
  totalTokens: number;
  inputTokensTotal: number;
  outputTokensTotal: number;
  tokenReports: number;
  toolCallsTotal: number;
  byModel: Array<{ model: string; count: number; tokens: number }>;
  byStatus: Array<{ status: string; count: number }>;
}

export interface AiAnalyticsSummary extends AiSummaryMetrics {
  /** Same metrics for the preceding period of equal length, when requested. */
  previous: AiSummaryMetrics | null;
}

export interface AiLogsPage {
  items: AiRequestLog[];
  total: number;
  page: number;
  limit: number;
}

export type ChatStreamEvent =
  | {
      type: "meta";
      conversationId: string;
      userMessage: ChatMessage;
    }
  | {
      type: "model";
      modelKey: string;
      provider: AiProvider;
      modelId: string;
      modelLabel: string;
      fallback: boolean;
    }
  | { type: "delta"; text: string }
  | ({ type: "tool" } & ChatToolEvent)
  | { type: "done"; assistantMessage: ChatMessage | null }
  | {
      type: "error";
      statusCode?: number;
      code?: string;
      message?: string;
      retryAfterSeconds?: number;
    };
