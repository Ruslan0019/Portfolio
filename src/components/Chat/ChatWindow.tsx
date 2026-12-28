"use client";

import { useCallback, useEffect, useState } from "react";
import { useChatSessionContext } from "@/components/Chat/model/ChatSessionProvider";
import ChatPanel from "@/components/Chat/ui/ChatPanel";
import ChatSidebar from "@/components/Chat/ui/ChatSidebar";

/**
 * Chat on the standalone `/chat` page.
 *
 * Logic and state live in the shared provider. Opening `/chat` always starts
 * a fresh conversation (like a new Gemini chat); previous conversations stay
 * available in the sidebar and can be reopened from there.
 */
export default function ChatWindow() {
  const session = useChatSessionContext();
  const { ensureHydrated, newChat, refreshConversations } = session;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    ensureHydrated();
    newChat();
    void refreshConversations();
  }, [ensureHydrated, newChat, refreshConversations]);

  const handleSelectConversation = useCallback(
    (conversationId: string) => {
      session.openConversation(conversationId);
      setSidebarOpen(false);
    },
    [session],
  );

  const handleNewChat = useCallback(() => {
    newChat();
    setSidebarOpen(false);
  }, [newChat]);

  return (
    <ChatPanel
      session={session}
      variant="page"
      sidebar={
        <ChatSidebar
          conversations={session.conversations}
          activeId={session.conversationId}
          loading={session.conversationsLoading}
          error={session.conversationsError}
          onSelect={handleSelectConversation}
          onNewChat={handleNewChat}
          onRefresh={refreshConversations}
          onClose={() => setSidebarOpen(false)}
        />
      }
      sidebarOpen={sidebarOpen}
      onOpenSidebar={() => setSidebarOpen(true)}
      onCloseSidebar={() => setSidebarOpen(false)}
    />
  );
}
