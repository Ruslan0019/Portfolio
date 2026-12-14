"use client";

import dynamic from "next/dynamic";

/**
 * Ленивая загрузка виджета: чат не попадает в initial JS всех страниц, пока
 * пользователь его не открыл. `ssr: false` допустим только в клиентском
 * компоненте, поэтому обёртка отдельная.
 */
const ChatWidget = dynamic(() => import("./ChatWidget"), {
  ssr: false,
});

export default function ChatWidgetMount() {
  return <ChatWidget />;
}
