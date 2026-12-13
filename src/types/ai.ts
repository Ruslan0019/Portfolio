/** Роли сообщений, которые возвращает бэкенд (`/api/ai/chat`). */
export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** `false`, если ответ оборвался и на бэке сохранён частичным. */
  complete: boolean;
  createdAt: string;
}

/** Сообщение с клиентскими флагами для стрима и оптимистичной отправки. */
export interface ChatUiMessage extends ChatMessage {
  /** Текст ещё дописывается — показываем курсор/индикатор. */
  streaming?: boolean;
  /** Пользовательское сообщение отправлено, но сервер ещё не подтвердил. */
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
