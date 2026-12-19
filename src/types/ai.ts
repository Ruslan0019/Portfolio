/** Roles of messages returned by the backend (`/api/ai/chat`). */
export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** `false` when the answer was cut off and stored partially on the backend. */
  complete: boolean;
  createdAt: string;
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
  | { type: "done"; assistantMessage: ChatMessage | null }
  | {
      type: "error";
      statusCode?: number;
      code?: string;
      message?: string;
      retryAfterSeconds?: number;
    };
