"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import type { NoteSection } from "@/types/notes";

interface NoteTocProps {
  sections: NoteSection[];
  slug: string;
}

export default function NoteToc({ sections, slug }: NoteTocProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const scrollToSection = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setActiveId(id);
      setIsMobileOpen(false);
    },
    []
  );

  // Scroll-spy: highlight the section currently in view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.boundingClientRect.y - a.boundingClientRect.y);
        if (visible.length > 0) {
          const id = visible[0].target.getAttribute("id");
          if (id) setActiveId(id);
        }
      },
      { rootMargin: "-18% 0% -55% 0%", threshold: 0 }
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    observerRef.current = observer;
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent/80">
          Contents
        </p>
      </div>

      <nav aria-label="Table of contents" className="flex flex-col gap-0.5">
        {sections.map((section) => (
          <Link
            key={section.id}
            href={`/notes/${slug}#${section.id}`}
            onClick={() => scrollToSection(section.id)}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              activeId === section.id
                ? "bg-surface text-text border border-accent/50"
                : "text-muted hover:bg-white/5 hover:text-text"
            }`}
          >
            <FiArrowRight
              size={10}
              className={`shrink-0 ${
                activeId === section.id ? "text-accent" : "text-muted/50"
              }`}
              aria-hidden
            />
            <span className="truncate">{section.title}</span>
            {section.kicker && (
              <span className="ml-auto shrink-0 font-mono text-[9px] text-muted/50">
                {section.kicker}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}
