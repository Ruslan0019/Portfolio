"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useChatSession } from "./useChatSession";
import type { ChatSession } from "./chatTypes";

/**
 * Одна сессия чата на всё приложение.
 *
 * Провайдер живёт в корневом layout, поэтому диалог не прерывается при
 * переходах между страницами, а страница `/chat` и плавающий виджет видят
 * одно и то же состояние.
 */
const ChatSessionContext = createContext<ChatSession | null>(null);

export function ChatSessionProvider({ children }: { children: ReactNode }) {
  const session = useChatSession();

  return (
    <ChatSessionContext.Provider value={session}>
      {children}
    </ChatSessionContext.Provider>
  );
}

export function useChatSessionContext(): ChatSession {
  const session = useContext(ChatSessionContext);

  if (!session) {
    throw new Error(
      "useChatSessionContext должен вызываться внутри <ChatSessionProvider>",
    );
  }

  return session;
}
