import Link from "next/link";
import type { NoteMeta } from "@/types/notes";

export interface NoteCardProps {
  note: NoteMeta;
  /** Hide the source line when the card is rendered inside a source view. */
  showSource?: boolean;
}

export function noteSourceLabel(note: NoteMeta): string {
  const primary = note.citations[0];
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

export function notePrimaryLabel(note: NoteMeta): string {
  const primary = note.citations[0];
  if (!primary) return "Note";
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

function primaryLocator(note: NoteMeta): string | null {
  const locator = note.citations[0]?.locator;
  if (!locator) return null;
  if (locator.chapter !== undefined) {
    return locator.chapterTitle
      ? `Ch. ${locator.chapter} · ${locator.chapterTitle}`
      : `Ch. ${locator.chapter}`;
  }
  return locator.chapterTitle ?? locator.section ?? locator.pages ?? null;
}

export default function NoteCard({ note, showSource = true }: NoteCardProps) {
  const primary = note.citations[0];
  const isBook = primary?.work.type === "book";
  const locator = primaryLocator(note);

  return (
    <article className="rounded-xl border border-line bg-surfaceRaised p-5 hover:bg-white/5 transition-colors group">
      <Link href={`/notes/${note.slug}`} className="block" title={note.title}>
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
              {note.readingTime} min read
            </span>
          </div>

          <h3 className="font-display text-xl text-text leading-tight group-hover:text-accent transition-colors">
            {note.title}
          </h3>

          {note.kicker && (
            <p className="text-sm text-muted/70 leading-relaxed">{note.kicker}</p>
          )}

          {note.lead && (
            <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2">
              {note.lead}
            </p>
          )}

          {showSource && (
            <p className="mt-1 border-t border-line/60 pt-2 font-mono text-[10px] text-muted/80">
              {noteSourceLabel(note)}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {note.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded border border-line/60 bg-surface/60 px-2 py-0.5 font-mono text-[10px] text-muted"
              >
                {tag}
              </span>
            ))}
            {note.tags.length > 4 && (
              <span className="rounded border border-line/60 bg-surface/60 px-2 py-0.5 font-mono text-[10px] text-muted/60">
                +{note.tags.length - 4}
              </span>
            )}
            {note.citations.length > 1 && (
              <span className="rounded border border-line/60 bg-surface/60 px-2 py-0.5 font-mono text-[10px] text-muted/70">
                +{note.citations.length - 1} sources
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
