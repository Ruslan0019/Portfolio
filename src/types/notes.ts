/**
 * Domain types for the Notes (/notes) personal library.
 *
 * Content lives as static files in the repository (content/notes/<slug>/)
 * and is generated at build time — there is no backend or database involved.
 */

export type NoteSlug = string;

/** A single section of a note, used for the search index and anchors. */
export interface NoteSection {
  /** Stable anchor id (matches the `id` on the <section> in content.html). */
  id: string;
  kicker: string;
  title: string;
}

/** A link in the sticky horizontal TOC rendered under the note hero. */
export interface NoteTocItem {
  /** Section anchor id (matches the `id` on the <section> in content.html). */
  id: string;
  label: string;
}

/** Metadata loaded from content/notes/<slug>/meta.json */
export interface NoteMeta {
  slug: string;
  title: string;
  kicker: string;
  lead: string;
  book: string;
  author: string;
  chapter: number;
  chapterTitle: string;
  tags: string[];
  sections: NoteSection[];
  /** Short TOC labels from the source cheatsheet; falls back to sections. */
  toc?: NoteTocItem[];
  readingTime: number;
  updatedAt: string;
}

/** A top-level block of content.html rendered in order by the reader page. */
export interface NoteBodyBlock {
  tag: "section" | "div";
  id: string | null;
  className: string | null;
  html: string;
}

/** A fully loaded note: metadata + raw HTML content. */
export interface Note {
  meta: NoteMeta;
  contentHtml: string;
}

/** Flattened entry used by the client-side search index. */
export interface SearchIndexEntry {
  slug: string;
  title: string;
  kicker: string;
  book: string;
  chapter: number;
  chapterTitle: string;
  tags: string[];
  sections: { id: string; title: string }[];
  /** Concatenated, lower-cased searchable text (title, sections, tags, body). */
  text: string;
}

/** Result of searching the notes library. */
export interface SearchResult {
  slug: string;
  title: string;
  kicker: string;
  chapter: number;
  chapterTitle: string;
  book: string;
  sections: { id: string; title: string }[];
  /** Best-matching section id, if the query hits a specific section. */
  sectionId: string | null;
  /** Short snippet around the match, with matches wrapped in <mark>. */
  snippet: string;
}

/** Adjacent notes for the reader prev/next navigation. */
export interface PrevNext {
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}
