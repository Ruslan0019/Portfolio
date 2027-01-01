import Link from "next/link";
import type { KnowledgeMeta } from "@/types/knowledge";

export interface KnowledgeCardProps {
  entry: KnowledgeMeta;
  /** Hide the source line when the card is rendered inside a source view. */
  showSource?: boolean;
}

export function knowledgeSourceLabel(entry: KnowledgeMeta): string {
  const primary = entry.citations[0];
  if (!primary) return "";
  const { work, publication } = primary;
  if (work.type === "book") {
    return [work.title, work.authors.join(", ")].filter(Boolean).join(" · ");
  }
  return [
    publication?.name ?? work.authors.join(", "),
    work.title,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function knowledgePrimaryLabel(entry: KnowledgeMeta): string {
  const primary = entry.citations[0];
  if (!primary) return "Knowledge entry";
  const { work, publication } = primary;
  if (work.type === "book") {
    return [work.title, work.authors.join(", ")].filter(Boolean).join(" — ");
  }
  return [
    publication?.name ?? work.authors.join(", "),
    work.title,
  ]
    .filter(Boolean)
    .join(" · ");
}

function primaryLocator(entry: KnowledgeMeta): string | null {
  const locator = entry.citations[0]?.locator;
  if (!locator) return null;
  if (locator.chapter !== undefined) {
    return locator.chapterTitle
      ? `Ch. ${locator.chapter} · ${locator.chapterTitle}`
      : `Ch. ${locator.chapter}`;
  }
  return locator.chapterTitle ?? locator.section ?? locator.pages ?? null;
}

export default function KnowledgeCard({ entry, showSource = true }: KnowledgeCardProps) {
  const primary = entry.citations[0];
  const isBook = primary?.work.type === "book";
  const locator = primaryLocator(entry);

  return (
    <article className="rounded-xl border border-line bg-surfaceRaised p-5 hover:bg-white/5 transition-colors group">
      <Link href={`/knowledge/${entry.slug}`} className="block" title={entry.title}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                isBook
                  ? "border-accent/30 bg-accent/10 text-accent/90"
                  : "border-blue-400/30 bg-blue-400/10 text-blue-300"
              }`}
            >
              {isBook ? "Book" : "Article"}
            </span>
            {locator && (
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent/80">
                {locator}
              </span>
            )}
            <span className="font-mono text-[10px] text-muted/70">
              {entry.readingTime} min read
            </span>
          </div>

          <h3 className="font-display text-xl text-text leading-tight group-hover:text-accent transition-colors">
            {entry.title}
          </h3>

          {entry.kicker && (
            <p className="text-sm text-muted/70 leading-relaxed">{entry.kicker}</p>
          )}

          {entry.lead && (
            <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2">
              {entry.lead}
            </p>
          )}

          {showSource && (
            <p className="mt-1 border-t border-line/60 pt-2 font-mono text-[10px] text-muted/80">
              {knowledgeSourceLabel(entry)}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {entry.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded border border-line/60 bg-surface/60 px-2 py-0.5 font-mono text-[10px] text-muted"
              >
                {tag}
              </span>
            ))}
            {entry.tags.length > 4 && (
              <span className="rounded border border-line/60 bg-surface/60 px-2 py-0.5 font-mono text-[10px] text-muted/60">
                +{entry.tags.length - 4}
              </span>
            )}
            {entry.citations.length > 1 && (
              <span className="rounded border border-line/60 bg-surface/60 px-2 py-0.5 font-mono text-[10px] text-muted/70">
                +{entry.citations.length - 1} sources
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
