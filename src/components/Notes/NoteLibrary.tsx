"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { FiArrowLeft, FiExternalLink, FiSearch } from "react-icons/fi";
import type {
  NoteMeta,
  NoteSearchEntry,
  NoteSourceGroup,
  NoteSourceWork,
} from "@/types/notes";
import { groupNotesBySource, sourceMetaParts } from "@/lib/note-sources";
import NoteCard from "./NoteCard";
import SourceCard from "./SourceCard";

interface NoteLibraryProps {
  index: NoteSearchEntry[];
  notes: NoteMeta[];
}

type KindFilter = "all" | "book" | "article";

const KIND_TABS: { value: KindFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "book", label: "Books" },
  { value: "article", label: "Articles" },
];

/** All searchable metadata + derived body text of a note, lowercased. */
function buildHaystack(note: NoteMeta, entry: NoteSearchEntry | undefined): string {
  const citationParts = note.citations.flatMap((citation) => [
    citation.work.title,
    citation.work.subtitle ?? "",
    citation.work.authors.join(" "),
    citation.work.publisher ?? "",
    citation.work.publishedAt ?? "",
    citation.publication?.name ?? "",
    citation.publication?.author ?? "",
    citation.locator?.chapterTitle ?? "",
    citation.locator?.section ?? "",
    citation.locator?.pages ?? "",
    citation.note ?? "",
    citation.quote ?? "",
  ]);

  return [
    note.title,
    note.kicker,
    note.lead,
    note.tags.join(" "),
    note.headings.map((heading) => heading.label).join(" "),
    citationParts.join(" "),
    entry?.headings.join(" ") ?? "",
    entry?.text ?? "",
  ]
    .join(" ")
    .toLowerCase();
}

/** Every search term must appear in the note (metadata, citations or body). */
function matchesQuery(haystack: string, query: string): boolean {
  const q = query.toLowerCase().trim();
  if (!q) return true;
  return q.split(/\s+/).every((term) => haystack.includes(term));
}

function noteCountLabel(count: number): string {
  return `${count} note${count !== 1 ? "s" : ""}`;
}

function sourceCountLabel(count: number): string {
  return `${count} source${count !== 1 ? "s" : ""}`;
}

const ACTION_BUTTON_CLASS =
  "rounded-lg border border-line bg-surfaceRaised px-3 py-1.5 text-sm text-text transition-colors hover:bg-white/5";

function EmptyState({
  message,
  hint,
  action,
}: {
  message: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line/60 bg-surface/60 p-12 text-center">
      <p className="text-muted">{message}</p>
      {hint && <p className="mt-2 text-sm text-muted/70">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

function ShelfSection({
  label,
  sources,
  onOpen,
}: {
  label: string;
  sources: NoteSourceGroup[];
  onOpen: (key: string) => void;
}) {
  const totalNotes = sources.reduce((sum, source) => sum + source.notes.length, 0);
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-baseline gap-2 border-b border-line/60 pb-2">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          {label}
        </h3>
        <span className="font-mono text-[10px] text-muted/50">
          {sourceCountLabel(sources.length)} · {noteCountLabel(totalNotes)}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 items-stretch">
        {sources.map((source) => (
          <SourceCard key={source.key} source={source} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

export default function NoteLibrary({ index, notes }: NoteLibraryProps) {
  const searchParams = useSearchParams();
  const urlSource = searchParams.get("source");

  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [selectedKey, setSelectedKey] = useState<string | null>(urlSource);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep local selection in sync with the URL (direct links, Back/Forward).
  useEffect(() => {
    setSelectedKey(urlSource);
  }, [urlSource]);

  useEffect(() => {
    const onPopState = () => {
      setSelectedKey(new URLSearchParams(window.location.search).get("source"));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateToSource = useCallback((key: string | null) => {
    setSelectedKey(key);
    const url = new URL(window.location.href);
    if (key) url.searchParams.set("source", key);
    else url.searchParams.delete("source");
    window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const searchBySlug = useMemo(
    () => new Map(index.map((entry) => [entry.slug, entry])),
    [index]
  );

  const haystacks = useMemo(
    () =>
      new Map(
        notes.map((note) => [
          note.slug,
          buildHaystack(note, searchBySlug.get(note.slug)),
        ])
      ),
    [notes, searchBySlug]
  );

  // Shelf sources grouped by primary citation (books + article publications).
  const sources = useMemo(() => groupNotesBySource(notes), [notes]);

  const sourceCounts = useMemo(
    () => ({
      all: sources.length,
      book: sources.filter((source) => source.kind === "book").length,
      article: sources.filter((source) => source.kind === "publication").length,
    }),
    [sources]
  );

  const noteKind = useMemo(() => {
    const map = new Map<string, "book" | "article">();
    for (const source of sources) {
      const value = source.kind === "book" ? "book" : "article";
      for (const note of source.notes) map.set(note.slug, value);
    }
    return map;
  }, [sources]);

  // Hotkey: "/" focuses the search input (unless already typing in a field),
  // Escape blurs it. Attached to window so it works anywhere on the page.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "/") {
        const target = event.target as HTMLElement | null;
        const isTyping = !!target?.closest(
          "input, textarea, select, [contenteditable]"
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

  const activeSource = selectedKey
    ? sources.find((source) => source.key === selectedKey) ?? null
    : null;
  const sourceMissing = selectedKey !== null && activeSource === null;

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;

  const shelfSources = useMemo(
    () =>
      sources.filter((source) =>
        kind === "all"
          ? true
          : kind === "book"
            ? source.kind === "book"
            : source.kind === "publication"
      ),
    [sources, kind]
  );

  const shelfBooks = useMemo(
    () => shelfSources.filter((source) => source.kind === "book"),
    [shelfSources]
  );
  const shelfPublications = useMemo(
    () => shelfSources.filter((source) => source.kind === "publication"),
    [shelfSources]
  );
  const shelfNoteCount = useMemo(
    () =>
      shelfSources.reduce((sum, source) => sum + source.notes.length, 0),
    [shelfSources]
  );

  // Shelf-wide search results (when no source is selected and a query is set).
  const searchMatches = useMemo(() => {
    if (activeSource || !hasQuery) return [];
    return notes.filter((note) => {
      if (kind !== "all" && noteKind.get(note.slug) !== kind) return false;
      return matchesQuery(haystacks.get(note.slug) ?? "", trimmedQuery);
    });
  }, [activeSource, hasQuery, notes, kind, noteKind, haystacks, trimmedQuery]);

  const searchGroups = useMemo(
    () => groupNotesBySource(searchMatches),
    [searchMatches]
  );

  // Search inside the selected source only.
  const sourceVisibleNotes = useMemo(() => {
    if (!activeSource) return [];
    if (!hasQuery) return activeSource.notes;
    return activeSource.notes.filter((note) =>
      matchesQuery(haystacks.get(note.slug) ?? "", trimmedQuery)
    );
  }, [activeSource, hasQuery, haystacks, trimmedQuery]);

  const sourceVisibleWorks = useMemo<NoteSourceWork[]>(() => {
    if (!activeSource || activeSource.kind !== "publication") return [];
    const visibleSlugs = new Set(sourceVisibleNotes.map((note) => note.slug));
    return activeSource.works
      .map((work) => ({
        ...work,
        notes: work.notes.filter((note) => visibleSlugs.has(note.slug)),
      }))
      .filter((work) => work.notes.length > 0);
  }, [activeSource, sourceVisibleNotes]);

  let summary: string;
  if (sourceMissing) {
    summary = "Source not found.";
  } else if (activeSource) {
    const total = activeSource.notes.length;
    summary = hasQuery
      ? `${sourceVisibleNotes.length} of ${noteCountLabel(total)} matching “${trimmedQuery}”.`
      : `${noteCountLabel(total)} in this source.`;
  } else if (hasQuery) {
    summary = `${searchMatches.length} of ${noteCountLabel(shelfNoteCount)} matching “${trimmedQuery}”${
      kind !== "all" ? ` · ${kind === "book" ? "books" : "articles"}` : ""
    }.`;
  } else {
    summary = `${sourceCountLabel(shelfSources.length)} · ${noteCountLabel(shelfNoteCount)}.`;
  }

  const searchPlaceholder = activeSource
    ? "Search in this source…"
    : "Search notes…";

  return (
    <section aria-labelledby="notes-library-heading">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent/80">
            {activeSource ? "Library / Source" : "Library"}
          </p>
          <h2
            id="notes-library-heading"
            className="mt-1 font-display text-2xl text-text"
          >
            Notes
          </h2>
          <p className="mt-2 text-sm text-muted">{summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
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

      {sourceMissing ? (
        <EmptyState
          message="This source is not in the library."
          action={
            <button
              type="button"
              onClick={() => navigateToSource(null)}
              className={ACTION_BUTTON_CLASS}
            >
              All sources
            </button>
          }
        />
      ) : activeSource ? (
        <div className="space-y-6">
          <div>
            <button
              type="button"
              onClick={() => navigateToSource(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surfaceRaised px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-accent/40 hover:text-text"
            >
              <FiArrowLeft size={12} aria-hidden />
              All sources
            </button>
          </div>

          <header className="rounded-2xl border border-line/60 bg-surface/40 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                  activeSource.kind === "book"
                    ? "border-accent/30 bg-accent/10 text-accent/90"
                    : "border-blue-400/30 bg-blue-400/10 text-blue-300"
                }`}
              >
                {activeSource.kind === "book" ? "Book" : "Articles"}
              </span>
              <span className="font-mono text-[10px] text-muted/70">
                {noteCountLabel(activeSource.notes.length)}
              </span>
              {activeSource.kind === "publication" && (
                <span className="font-mono text-[10px] text-muted/70">
                  · {activeSource.works.length} article
                  {activeSource.works.length !== 1 ? "s" : ""}
                </span>
              )}
              {activeSource.updatedAt && (
                <span className="font-mono text-[10px] text-muted/70">
                  · Updated {activeSource.updatedAt}
                </span>
              )}
            </div>

            <h3 className="mt-3 font-display text-2xl leading-tight text-text md:text-3xl">
              {activeSource.title}
            </h3>

            {activeSource.subtitle && (
              <p className="mt-2 text-base leading-relaxed text-muted/80">
                {activeSource.subtitle}
              </p>
            )}

            {activeSource.about && (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
                {activeSource.about}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] text-muted/80">
              {sourceMetaParts(activeSource).map((part) => (
                <span key={part}>{part}</span>
              ))}
              {activeSource.url && (
                <a
                  href={activeSource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-accent transition-colors hover:underline"
                >
                  Visit source
                  <FiExternalLink size={11} aria-hidden />
                </a>
              )}
            </div>
          </header>

          {sourceVisibleNotes.length === 0 ? (
            <EmptyState
              message={`No notes in this source match “${trimmedQuery}”.`}
              action={
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className={ACTION_BUTTON_CLASS}
                >
                  Clear search
                </button>
              }
            />
          ) : activeSource.kind === "book" ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 items-stretch">
              {sourceVisibleNotes.map((note) => (
                <NoteCard key={note.slug} note={note} showSource={false} />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {sourceVisibleWorks.map((work) => (
                <section key={work.id} className="space-y-3">
                  <div className="flex flex-wrap items-baseline gap-2 border-b border-line/60 pb-2">
                    <span className="rounded border border-blue-400/30 bg-blue-400/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-blue-300">
                      Article
                    </span>
                    <h4 className="font-display text-lg leading-tight text-text">
                      {work.title}
                    </h4>
                    {work.publishedAt && (
                      <span className="font-mono text-[10px] text-muted/70">
                        {work.publishedAt}
                      </span>
                    )}
                    <span className="font-mono text-[10px] text-muted/50">
                      {noteCountLabel(work.notes.length)}
                    </span>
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
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 items-stretch">
                    {work.notes.map((note) => (
                      <NoteCard
                        key={note.slug}
                        note={note}
                        showSource={false}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-line/60 bg-surface/40 p-2.5">
            <div
              className="flex flex-wrap gap-1"
              role="tablist"
              aria-label="Filter sources by type"
            >
              {KIND_TABS.map((tab) => {
                const active = kind === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setKind(tab.value)}
                    className={`rounded-lg px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                      active
                        ? "border border-accent/40 bg-accent/10 text-accent"
                        : "border border-transparent text-muted hover:bg-white/5 hover:text-text"
                    }`}
                  >
                    {tab.label}
                    <span className="ml-1.5 opacity-60">
                      {sourceCounts[tab.value]}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="ml-auto hidden font-mono text-[10px] uppercase tracking-[0.12em] text-muted/50 sm:inline">
              Press / to search
            </span>
          </div>

          {hasQuery ? (
            searchGroups.length === 0 ? (
              <EmptyState
                message="No notes match your search."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setKind("all");
                    }}
                    className={ACTION_BUTTON_CLASS}
                  >
                    Reset filters
                  </button>
                }
              />
            ) : (
              <div className="space-y-8">
                {searchGroups.map((group) => (
                  <div key={group.key}>
                    <div className="mb-3 flex flex-wrap items-baseline gap-2 border-b border-line/60 pb-2">
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                          group.kind === "book"
                            ? "border-accent/30 bg-accent/10 text-accent/90"
                            : "border-blue-400/30 bg-blue-400/10 text-blue-300"
                        }`}
                      >
                        {group.kind === "book" ? "Book" : "Articles"}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateToSource(group.key)}
                        className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-accent"
                        title={`Open ${group.title}`}
                      >
                        {group.title}
                      </button>
                      <span className="font-mono text-[10px] text-muted/50">
                        {noteCountLabel(group.notes.length)}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 items-stretch">
                      {group.notes.map((note) => (
                        <NoteCard key={note.slug} note={note} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : shelfSources.length === 0 ? (
            <EmptyState
              message={
                sources.length === 0
                  ? "No notes yet."
                  : `No ${kind === "book" ? "book" : "article"} sources yet.`
              }
              hint={
                sources.length > 0 && kind !== "all"
                  ? `${
                      kind === "book" ? "Book" : "Article"
                    } sources appear here after you add a note that cites ${
                      kind === "book" ? "a book" : "an article"
                    }.`
                  : undefined
              }
              action={
                kind !== "all" ? (
                  <button
                    type="button"
                    onClick={() => setKind("all")}
                    className={ACTION_BUTTON_CLASS}
                  >
                    Show all sources
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-10">
              {shelfBooks.length > 0 && (
                <ShelfSection
                  label="Books"
                  sources={shelfBooks}
                  onOpen={navigateToSource}
                />
              )}
              {shelfPublications.length > 0 && (
                <ShelfSection
                  label="Article sources"
                  sources={shelfPublications}
                  onOpen={navigateToSource}
                />
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
