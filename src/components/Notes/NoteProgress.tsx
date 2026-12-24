"use client";

import { useCallback, useEffect, useState } from "react";
import type { NoteSection } from "@/types/notes";

interface NoteProgressProps {
  slug: string;
  sections?: NoteSection[];
}

export default function NoteProgress({ slug, sections }: NoteProgressProps) {
  const [progress, setProgress] = useState(0);
  const [currentSection, setCurrentSection] = useState<string | null>(null);

  const handleScroll = useCallback(() => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const p = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
    setProgress(Math.min(100, Math.max(0, p)));

    if (sections?.length) {
      let current: string | null = null;
      let bestTop = Infinity;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          const top = rect.top + window.pageYOffset;
          // Section counts as "current" once its top is within the viewport.
          if (top <= window.pageYOffset + 140 && top < bestTop) {
            bestTop = top;
            current = section.id;
          }
        }
      }
      setCurrentSection(current);
    }
  }, [sections, slug]);

  useEffect(() => {
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const sectionLabel = sections?.find((s) => s.id === currentSection)?.title;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="w-full h-1.5 rounded-full border border-line/50 bg-surface/60 overflow-hidden">
        <div
          className="h-full bg-accent rounded-full transition-none"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          Progress
        </span>
        <span className="font-mono text-[10px] text-accent/80">{progress}%</span>
      </div>
      {currentSection && sectionLabel && (
        <div className="pl-1">
          <span className="font-mono text-[10px] text-muted/60">Now reading:</span>{" "}
          <span className="font-mono text-[10px] text-text">{sectionLabel}</span>
        </div>
      )}
    </div>
  );
}
