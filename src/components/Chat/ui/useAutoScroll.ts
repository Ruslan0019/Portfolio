"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Distance from the bottom that still counts as "following the latest message". */
const BOTTOM_THRESHOLD_PX = 100;

/**
 * Message log scrolling.
 *
 * Auto-scroll only runs when the user is already at the bottom — otherwise
 * they are reading history and should not be yanked on every stream delta.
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
