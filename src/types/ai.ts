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

export interface SendChatResult {
  conversationId: string;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage | null;
}

export type ChatStreamEvent =
  | {
      type: "meta";
      conversationId: string;
      userMessage: ChatMessage;
    }
  | { type: "delta"; text: string }
  | { type: "done"; assistantMessage: ChatMessage | null }
  | {
      type: "error";
      statusCode?: number;
      code?: string;
      message?: string;
    };
