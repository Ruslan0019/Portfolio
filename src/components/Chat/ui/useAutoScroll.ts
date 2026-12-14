"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Насколько близко к низу считается «пользователь читает последнее сообщение». */
const BOTTOM_THRESHOLD_PX = 100;

/**
 * Скролл лога сообщений.
 *
 * Автоскролл срабатывает только если пользователь уже был внизу — иначе он
 * читает историю и не должен дёргаться на каждой дельте стрима.
 */
export function useAutoScroll(dependency: unknown) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  const [atBottom, setAtBottom] = useState(true);

  const scrollToBottom = useCallback((smooth = false) => {
    const element = scrollRef.current;
    if (!element) return;

    nearBottomRef.current = true;
    setAtBottom(true);
    element.scrollTo({
      top: element.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const handleScroll = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;

    const distance =
      element.scrollHeight - element.scrollTop - element.clientHeight;
    const near = distance < BOTTOM_THRESHOLD_PX;

    nearBottomRef.current = near;
    setAtBottom(near);
  }, []);

  useEffect(() => {
    if (!nearBottomRef.current) return;

    const frame = requestAnimationFrame(() => {
      const element = scrollRef.current;
      if (element) element.scrollTop = element.scrollHeight;
    });

    return () => cancelAnimationFrame(frame);
  }, [dependency]);

  return { scrollRef, atBottom, handleScroll, scrollToBottom };
}
