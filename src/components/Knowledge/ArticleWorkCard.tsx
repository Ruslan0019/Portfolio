import Link from "next/link";
import { FiExternalLink } from "react-icons/fi";
import type { KnowledgeMeta, KnowledgeSourceWork } from "@/types/knowledge";

export interface ArticleWorkCardProps {
  work: KnowledgeSourceWork;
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

/**
 * One article work of a publication source: original article metadata (title, date,
 * "Read article" link) and its knowledge entry cards live inside the same card.
 */
export default function ArticleWorkCard({ work }: ArticleWorkCardProps) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-xl border border-line bg-surfaceRaised p-5 transition-colors hover:bg-white/5">
      <header className="flex flex-col gap-2 border-b border-line/60 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded border border-blue-400/30 bg-blue-400/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-blue-300">
            Article
          </span>
          {work.publishedAt && (
            <span className="font-mono text-[10px] text-muted/70">
              {work.publishedAt}
            </span>
          )}
          {work.entries.length > 1 && (
            <span className="font-mono text-[10px] text-muted/50">
              {work.entries.length} notes
            </span>
          )}
          {work.url && (
            <a
              href={work.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-accent transition-colors hover:underline"
            >
              Read article
              <FiExternalLink size={10} aria-hidden />
            </a>
          )}
        </div>
        <h4 className="font-display text-base leading-snug text-text/90">
          {work.title}
        </h4>
      </header>

      {work.entries.map((entry) => {
        const locator = primaryLocator(entry);
        return (
          <Link
            key={entry.slug}
            href={`/knowledge/${entry.slug}`}
            className="group flex flex-1 flex-col gap-3"
            title={entry.title}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] text-muted/70">
                {entry.readingTime} min read
              </span>
              {locator && (
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent/80">
                  {locator}
                </span>
              )}
            </div>

            <h3 className="font-display text-xl leading-tight text-text transition-colors group-hover:text-accent">
              {entry.title}
            </h3>

            {entry.kicker && (
              <p className="text-sm leading-relaxed text-muted/70">
                {entry.kicker}
              </p>
            )}

            {entry.lead && (
              <p className="line-clamp-2 text-sm leading-relaxed text-muted">
                {entry.lead}
              </p>
            )}

            <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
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
          </Link>
        );
      })}
    </article>
  );
}
