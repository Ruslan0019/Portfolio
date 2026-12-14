"use client";

import { useEffect } from "react";
import { useChatSessionContext } from "@/components/Chat/model/ChatSessionProvider";
import ChatPanel from "@/components/Chat/ui/ChatPanel";

/**
 * Чат на отдельной странице `/chat`.
 *
 * Логика и состояние живут в общем провайдере, поэтому при переходе на виджет
 * или обратно диалог не теряется. Здесь — только гидратация и разметка.
 */
export default function ChatWindow() {
  const session = useChatSessionContext();
  const { ensureHydrated } = session;

  useEffect(() => {
    ensureHydrated();
  }, [ensureHydrated]);

  return <ChatPanel session={session} variant="page" />;
}
