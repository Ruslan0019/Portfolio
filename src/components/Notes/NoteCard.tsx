import Link from "next/link";
import type { NoteMeta } from "@/types/notes";

/** Fields NoteCard actually renders — compatible with both NoteMeta and search entries. */
export interface NoteCardProps {
  slug: string;
  title: string;
  kicker: string;
  lead?: string;
  book: string;
  chapter: number;
  chapterTitle: string;
  tags: string[];
  readingTime?: number;
}

export default function NoteCard({ slug, title, kicker, lead, book, chapter, chapterTitle, tags, readingTime }: NoteCardProps) {
  return (
    <article className="rounded-xl border border-line bg-surfaceRaised p-5 hover:bg-white/5 transition-colors group">
      <Link
        href={`/notes/${slug}`}
        className="block"
        title={title}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent/80">
              Ch. {chapter} · {chapterTitle.split(" — ")[0] ?? chapterTitle}
            </p>
            {readingTime && (
              <span className="font-mono text-[10px] text-muted/70">
                {readingTime} min read
              </span>
            )}
          </div>
          <h3 className="font-display text-xl text-text leading-tight group-hover:text-accent transition-colors">
            {title}
          </h3>
          {kicker && (
            <p className="text-sm text-muted/70 leading-relaxed">{kicker}</p>
          )}
          {lead && (
            <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2">{lead}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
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
        </div>
      </Link>
    </article>
  );
}

/** Allow passing a full NoteMeta where NoteCardProps is expected. */
export function noteCardFromMeta(meta: NoteMeta): NoteCardProps {
  return {
    slug: meta.slug,
    title: meta.title,
    kicker: meta.kicker,
    lead: meta.lead,
    book: meta.book,
    chapter: meta.chapter,
    chapterTitle: meta.chapterTitle,
    tags: meta.tags,
    readingTime: meta.readingTime,
  };
}
