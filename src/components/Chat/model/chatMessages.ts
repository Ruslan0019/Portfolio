import type { ChatMessage, ChatUiMessage } from "@/types/ai";

/**
 * Pure message-list transitions.
 *
 * No React, network, or timers here — only data. These functions are easy to
 * read and test in isolation while `useChatSession` stays an effect orchestrator.
 */

export interface StartExchangeInput {
  text: string;
  localUserId: string;
  assistantId: string;
  /** On retry, the user message is already in the list. */
  isRetry: boolean;
  createdAt: string;
}

export function startExchange(
  messages: ChatUiMessage[],
  input: StartExchangeInput,
): ChatUiMessage[] {
  const base = input.isRetry
    ? messages
    : [
        ...messages,
        {
          id: input.localUserId,
          role: "user" as const,
          content: input.text,
          complete: true,
          createdAt: input.createdAt,
          pending: true,
        },
      ];

  return [
    ...base.filter((message) => message.id !== input.assistantId),
    {
      id: input.assistantId,
      role: "assistant" as const,
      content: "",
      complete: false,
      createdAt: input.createdAt,
      streaming: true,
    },
  ];
}

export function applyMeta(
  messages: ChatUiMessage[],
  localUserId: string,
  userMessage: ChatMessage,
): ChatUiMessage[] {
  if (messages.some((message) => message.id === userMessage.id)) {
    return messages;
  }

  return messages.map((message) =>
    message.id === localUserId ? { ...userMessage } : message,
  );
}

export function applyDelta(
  messages: ChatUiMessage[],
  assistantId: string,
  chunk: string,
): ChatUiMessage[] {
  return messages.map((message) =>
    message.id === assistantId
      ? {
          ...message,
          content: message.content + chunk,
          streaming: true,
          pending: false,
        }
      : message,
  );
}

export function applyDone(
  messages: ChatUiMessage[],
  assistantId: string,
  assistantMessage: ChatMessage | null,
): ChatUiMessage[] {
  const withoutPlaceholder = messages.filter(
    (message) => message.id !== assistantId,
  );

  if (!assistantMessage) {
    const partial = messages.find((message) => message.id === assistantId);

    if (!partial?.content) return withoutPlaceholder;

    return messages.flatMap((message) =>
      message.id === assistantId
        ? [
            {
              ...message,
              streaming: false,
              complete: false,
              pending: false,
            },
          ]
        : [message],
    );
  }

  if (withoutPlaceholder.some((message) => message.id === assistantMessage.id)) {
    return withoutPlaceholder;
  }

  return [...withoutPlaceholder, assistantMessage];
}

/** Interrupted answer: keep received deltas and mark the message incomplete. */
export function applyInterrupted(
  messages: ChatUiMessage[],
  assistantId: string,
  localUserId: string,
): ChatUiMessage[] {
  return messages.flatMap((message) => {
    if (message.id === localUserId) {
      return [{ ...message, pending: false }];
    }

    if (message.id !== assistantId) return [message];
    if (!message.content) return [];

    return [
      {
        ...message,
        streaming: false,
        complete: false,
        pending: false,
      },
    ];
  });
}

export function applyFailure(
  messages: ChatUiMessage[],
  assistantId: string,
  localUserId: string,
  hasPartial: boolean,
): ChatUiMessage[] {
  const next = hasPartial
    ? messages.map((message) =>
        message.id === assistantId
          ? {
              ...message,
              streaming: false,
              complete: false,
              pending: false,
            }
          : message,
      )
    : messages.filter((message) => message.id !== assistantId);

  return next.map((message) =>
    message.id === localUserId ? { ...message, pending: false } : message,
  );
}
