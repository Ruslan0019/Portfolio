"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FiSearch } from "react-icons/fi";
import type { NoteMeta, SearchIndexEntry } from "@/types/notes";
import NoteCard, { type NoteCardProps } from "./NoteCard";

interface NoteLibraryProps {
  index: SearchIndexEntry[];
  notes: NoteMeta[];
}

/** Simple substring match over all searchable fields (every term must match). */
function matchesQuery(entry: SearchIndexEntry, query: string): boolean {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  const terms = q.split(/\s+/).filter(Boolean);
  const haystack = [
    entry.title,
    entry.kicker,
    entry.book,
    entry.tags.join(" "),
    entry.sections.map((s) => s.title).join(" "),
  ]
    .join(" ")
    .toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

export default function NoteLibrary({ index, notes }: NoteLibraryProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const notesBySlug = useMemo(
    () => new Map(notes.map((n) => [n.slug, n])),
    [notes],
  );

  // Hotkey: "/" focuses the search input (unless already typing in a field),
  // Escape blurs it. Attached to window so it works anywhere on the page.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "/") {
        const target = event.target as HTMLElement | null;
        const isTyping = !!target?.closest(
          "input, textarea, select, [contenteditable]",
        );
        if (!isTyping) {
          event.preventDefault();
          inputRef.current?.focus();
        }
      } else if (event.key === "Escape") {
        inputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(
    () => index.filter((entry) => matchesQuery(entry, query)),
    [index, query],
  );

  // Group by chapter title for the library view.
  const groups = useMemo(() => {
    const map = new Map<string, SearchIndexEntry[]>();
    for (const entry of filtered) {
      const key = `${entry.chapterTitle} — ${entry.book}`;
      const list = map.get(key) ?? [];
      list.push(entry);
      map.set(key, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <section aria-labelledby="notes-library-heading">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent/80">
            Library
          </p>
          <h2
            id="notes-library-heading"
            className="mt-1 font-display text-2xl text-text"
          >
            Notes
          </h2>
          <p className="mt-2 text-sm text-muted">
            {filtered.length} of {index.length} note
            {index.length !== 1 ? "s" : ""} {query ? `matching “${query}”` : ""}
            .
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="relative flex items-center shrink-0 min-[320px]:w-[260px]">
            <FiSearch
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              ref={inputRef}
              autoComplete="off"
              spellCheck={false}
              placeholder="Search notes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-lg border border-line bg-surfaceRaised text-text focus:outline-none focus:border-accent w-full min-w-[200px]"
            />
          </label>
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded-lg border border-line bg-surfaceRaised text-text px-3 py-2 hover:bg-white/5 transition-colors"
              title="Clear search"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line/60 bg-surface/60 p-12 text-center">
          <p className="text-muted">No notes match your search.</p>
          {query && (
            <p className="mt-2 text-sm text-muted/70">
              Try a different keyword or clear the search.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {groups.map(([chapterTitle, entries]) => (
            <div key={chapterTitle} className="mb-10">
              <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-accent/80">
                {chapterTitle}
              </h3>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {entries.map((entry) => {
                  const meta = notesBySlug.get(entry.slug);
                  const props: NoteCardProps = meta
                    ? {
                        slug: meta.slug,
                        title: meta.title,
                        kicker: meta.kicker,
                        lead: meta.lead,
                        book: meta.book,
                        chapter: meta.chapter,
                        chapterTitle: meta.chapterTitle,
                        tags: meta.tags,
                        readingTime: meta.readingTime,
                      }
                    : {
                        slug: entry.slug,
                        title: entry.title,
                        kicker: entry.kicker,
                        book: entry.book,
                        chapter: entry.chapter,
                        chapterTitle: entry.chapterTitle,
                        tags: entry.tags,
                      };
                  return <NoteCard key={entry.slug} {...props} />;
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
