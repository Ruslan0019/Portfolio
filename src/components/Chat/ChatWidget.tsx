"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FiMessageCircle, FiX } from "react-icons/fi";
import { useChatSessionContext } from "./model/ChatSessionProvider";
import ChatPanel from "./ui/ChatPanel";

/**
 * Плавающий AI-чат в правом нижнем углу — на всех страницах, кроме `/chat`.
 *
 * Состояние диалога берётся из общего провайдера: закрытие панели или переход
 * на другую страницу не прерывают стрим.
 */
export default function ChatWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const session = useChatSessionContext();
  const { ensureHydrated } = session;

  const [open, setOpen] = useState(false);
  // Панель монтируем при первом открытии и дальше только скрываем — так
  // сохраняются черновик и позиция скролла.
  const [everOpened, setEverOpened] = useState(false);
  const [unread, setUnread] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousStatusRef = useRef(session.status);

  const hiddenOnPage = pathname?.startsWith("/chat") ?? false;

  const openPanel = useCallback(() => {
    setOpen(true);
    setEverOpened(true);
    setUnread(false);
    ensureHydrated();
  }, [ensureHydrated]);

  const closePanel = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus({ preventScroll: true });
  }, []);

  const handleExpand = useCallback(() => {
    setOpen(false);
    router.push("/chat");
  }, [router]);

  // Бейдж «есть новый ответ»: ответ завершился, пока панель была закрыта.
  useEffect(() => {
    const wasBusy =
      previousStatusRef.current === "sending" ||
      previousStatusRef.current === "streaming";

    previousStatusRef.current = session.status;

    if (hiddenOnPage) return;

    if (open) {
      setUnread(false);
      return;
    }

    if (wasBusy && session.status === "idle") {
      setUnread(true);
    }
  }, [session.status, open, hiddenOnPage]);

  // Esc и клик вне панели (только на десктопе, где она не на весь экран).
  useEffect(() => {
    if (!open || hiddenOnPage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (window.matchMedia("(max-width: 639px)").matches) return;

      const target = event.target as Node | null;
      if (target && rootRef.current?.contains(target)) return;

      closePanel();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, hiddenOnPage, closePanel]);

  // На мобильном открытая панель занимает весь экран — блокируем скролл body.
  useEffect(() => {
    if (!open || hiddenOnPage) return;
    if (!window.matchMedia("(max-width: 639px)").matches) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, hiddenOnPage]);

  // Фокус в поле ввода при открытии (панель остаётся смонтированной).
  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => {
      panelRef.current
        ?.querySelector<HTMLTextAreaElement>("[data-chat-input]")
        ?.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(frame);
  }, [open]);

  if (hiddenOnPage) return null;

  return (
    <div ref={rootRef}>
      <button
        ref={launcherRef}
        type="button"
        onClick={open ? closePanel : openPanel}
        aria-label={open ? "Закрыть AI-чат" : "Открыть AI-чат"}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={everOpened ? "chat-widget-panel" : undefined}
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[80] h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 via-teal-400 to-cyan-500 text-darkGray shadow-xl shadow-emerald-500/25 transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 md:right-6 ${
          open ? "hidden sm:flex" : "flex"
        }`}
      >
        {session.isBusy && (
          <span
            aria-hidden
            className="absolute inset-0 animate-ping rounded-full bg-emerald-300/30"
          />
        )}

        {open ? <FiX size={22} /> : <FiMessageCircle size={22} />}

        {unread && !open && (
          <span
            aria-hidden
            className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-darkGray bg-emerald-400"
          />
        )}
        {unread && !open && <span className="sr-only">Есть новый ответ</span>}
      </button>

      {everOpened && (
        <div
          ref={panelRef}
          id="chat-widget-panel"
          role="dialog"
          aria-label="AI-чат"
          className={`fixed inset-0 z-[80] flex-col bg-[#202523] ${
            open ? "flex chat-widget-enter" : "hidden"
          } sm:bottom-24 sm:left-auto sm:right-6 sm:top-auto sm:h-[min(620px,calc(100dvh-8rem))] sm:w-[400px] sm:overflow-hidden sm:rounded-3xl sm:border sm:border-border sm:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.9)]`}
        >
          <ChatPanel
            session={session}
            variant="widget"
            onClose={closePanel}
            onExpand={handleExpand}
          />
        </div>
      )}
    </div>
  );
}
