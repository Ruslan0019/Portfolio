import type { ChatUiMessage } from "@/types/ai";

export type ChatStatus = "idle" | "sending" | "streaming" | "error";

/** Ошибка, которую показываем в плашке над полем ввода. */
export interface ChatErrorState {
  code: string;
  message: string;
  retryable: boolean;
}

/** Данные для повторной отправки с тем же `clientMessageId`. */
export interface FailedSend {
  message: string;
  clientMessageId: string;
  assistantId: string;
}

/**
 * Публичный контракт сессии чата.
 *
 * Модель не знает про разметку: UI только отображает состояние и вызывает
 * действия. Благодаря этому один и тот же диалог используют и страница
 * `/chat`, и плавающий виджет.
 */
export interface ChatSession {
  // Состояние
  messages: ChatUiMessage[];
  status: ChatStatus;
  hydrating: boolean;
  conversationId: string | null;
  error: ChatErrorState | null;
  historyError: string | null;
  isBusy: boolean;
  cooldownSeconds: number;
  canRetry: boolean;

  // Действия
  /** Загружает историю один раз (идемпотентно) — страница зовёт при монтировании, виджет при открытии. */
  ensureHydrated: () => void;
  send: (text: string) => void;
  retry: () => void;
  stop: () => void;
  newChat: () => void;
  retryHistory: () => void;
  dismissHistoryError: () => void;
  dismissError: () => void;
}
