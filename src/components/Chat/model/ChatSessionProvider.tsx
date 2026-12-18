"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useChatSession } from "./useChatSession";
import type { ChatSession } from "./chatTypes";

/**
 * One chat session for the whole application.
 *
 * The provider lives in the root layout so conversations survive page
 * transitions, and the `/chat` page and floating widget see the same state.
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
      "useChatSessionContext must be called inside <ChatSessionProvider>",
    );
  }

  return session;
}
