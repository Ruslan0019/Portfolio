import type { ConversationItem } from "@/lib/ai-chat";
import type { AiModelInfo, ChatUiMessage } from "@/types/ai";

export type ChatStatus = "idle" | "sending" | "streaming" | "error";

/** Error shown in the banner above the composer. */
export interface ChatErrorState {
  code: string;
  message: string;
  retryable: boolean;
}

/** Data needed to resend with the same `clientMessageId`. */
export interface FailedSend {
  message: string;
  clientMessageId: string;
  assistantId: string;
}

/**
 * Public contract of the chat session.
 *
 * The model knows nothing about markup: the UI only renders state and calls
 * actions. That lets the `/chat` page and the floating widget share one
 * conversation.
 */
export interface ChatSession {
  // State
  messages: ChatUiMessage[];
  status: ChatStatus;
  /** Tool currently executing (webSearch, webExtract, getWeather). */
  activeTool: string | null;
  hydrating: boolean;
  conversationId: string | null;
  error: ChatErrorState | null;
  historyError: string | null;
  isBusy: boolean;
  cooldownSeconds: number;

  // Model selection
  models: AiModelInfo[];
  modelsLoaded: boolean;
  modelsError: string | null;
  /** Preferred/current model key (`provider:modelId`). */
  selectedModel: string | null;
  /** Model that is currently answering (updates live on fallback). */
  activeModel: AiModelInfo | null;
  /** Short notice shown after the backend switches models mid-request. */
  fallbackNotice: string | null;

  // Conversation history sidebar
  conversations: ConversationItem[];
  conversationsLoading: boolean;
  conversationsError: string | null;
  refreshConversations: () => void;
  openConversation: (conversationId: string) => void;

  // Actions
  /** Loads the model catalog once (idempotent) — the page calls it on mount, the widget on open. */
  ensureHydrated: () => void;
  send: (text: string) => void;
  retry: () => void;
  stop: () => void;
  newChat: () => void;
  retryHistory: () => void;
  dismissHistoryError: () => void;
  dismissError: () => void;
  selectModel: (modelKey: string) => void;
  retryModels: () => void;
}
