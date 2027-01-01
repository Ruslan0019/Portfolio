"use client";

import type { KnowledgeSourceGroup } from "@/types/knowledge";
import { sourceMetaParts } from "@/lib/knowledge-sources";

export interface SourceCardProps {
  source: KnowledgeSourceGroup;
  onOpen: (key: string) => void;
}

function collectTags(source: KnowledgeSourceGroup): string[] {
  const tags: string[] = [];
  for (const entry of source.entries) {
    for (const tag of entry.tags) {
      if (!tags.includes(tag)) tags.push(tag);
    }
  }
  return tags;
}

export default function SourceCard({ source, onOpen }: SourceCardProps) {
  const isBook = source.kind === "book";
  const entryCount = source.entries.length;
  const articleCount = source.works.length;
  const meta = sourceMetaParts(source);
  const tags = collectTags(source);

  return (
    <button
      type="button"
      onClick={() => onOpen(source.key)}
      className="group flex h-full w-full flex-col gap-3 rounded-xl border border-line bg-surfaceRaised p-5 text-left transition-colors hover:border-accent/40 hover:bg-white/5 focus:outline-none focus-visible:border-accent"
      aria-label={`Open source ${source.title}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
            isBook
              ? "border-accent/30 bg-accent/10 text-accent/90"
              : "border-blue-400/30 bg-blue-400/10 text-blue-300"
          }`}
        >
          {isBook ? "Book" : "Articles"}
        </span>
        <span className="font-mono text-[10px] text-muted/70">
          {entryCount} entr{entryCount !== 1 ? "ies" : "y"}
        </span>
        {!isBook && (
          <span className="font-mono text-[10px] text-muted/70">
            · {articleCount} article{articleCount !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <h3 className="font-display text-xl leading-tight text-text transition-colors group-hover:text-accent">
        {source.title}
      </h3>

      {source.subtitle && (
        <p className="text-sm leading-relaxed text-muted/70">
          {source.subtitle}
        </p>
      )}

      {source.about && (
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">
          {source.about}
        </p>
      )}

      <div className="mt-auto space-y-2 pt-1">
        {meta.length > 0 && (
          <p className="border-t border-line/60 pt-2 font-mono text-[10px] text-muted/80">
            {meta.join(" · ")}
          </p>
        )}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded border border-line/60 bg-surface/60 px-2 py-0.5 font-mono text-[10px] text-muted"
              >
                {tag}
              </span>
            ))}
            {tags.length > 4 && (
              <span className="rounded border border-line/60 bg-surface/60 px-2 py-0.5 font-mono text-[10px] text-muted/60">
                +{tags.length - 4}
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
