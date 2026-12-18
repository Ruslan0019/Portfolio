"use client";

import dynamic from "next/dynamic";

/**
 * Lazy-load the widget so the chat bundle stays out of every page's initial JS
 * until the user opens it. `ssr: false` is only allowed in a client component,
 * which is why this thin wrapper exists.
 */
const ChatWidget = dynamic(() => import("./ChatWidget"), {
  ssr: false,
});

export default function ChatWidgetMount() {
  return <ChatWidget />;
}
