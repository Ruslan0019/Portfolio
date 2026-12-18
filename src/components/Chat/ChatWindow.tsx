"use client";

import { useEffect } from "react";
import { useChatSessionContext } from "@/components/Chat/model/ChatSessionProvider";
import ChatPanel from "@/components/Chat/ui/ChatPanel";

/**
 * Chat on the standalone `/chat` page.
 *
 * Logic and state live in the shared provider, so navigating between the page
 * and the floating widget never loses the conversation. This component only
 * triggers hydration and renders the markup.
 */
export default function ChatWindow() {
  const session = useChatSessionContext();
  const { ensureHydrated } = session;

  useEffect(() => {
    ensureHydrated();
  }, [ensureHydrated]);

  return <ChatPanel session={session} variant="page" />;
}
