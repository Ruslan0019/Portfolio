/**
 * Domain types for the Notes (/notes) personal library.
 *
 * A note is a standalone MDX file (content/notes/<slug>/note.mdx) with
 * frontmatter. External works (books, articles) live in the catalog under
 * content/catalog/ and are referenced from the note, never copied into it.
 */

export type NoteSlug = string;

export type WorkType = "book" | "article";

/** A publication / blog / author site that groups articles. */
export interface Publication {
  id: string;
  name: string;
  url: string;
  author?: string;
  about?: string;
}

/** A bibliographic card for a book or an article. Content is never stored here. */
export interface Work {
  id: string;
  type: WorkType;
  title: string;
  subtitle?: string;
  authors: string[];
  year?: number;
  publisher?: string;
  isbn?: string;
  url?: string;
  publicationId?: string;
  publishedAt?: string;
}

/** Where in a work a note came from. Used for verification. */
export interface CitationLocator {
  chapter?: number;
  chapterTitle?: string;
  section?: string;
  pages?: string;
}

export interface Citation {
  workId: string;
  locator?: CitationLocator;
  /** Short quote (max 280 chars) kept for verification, never a full text copy. */
  quote?: string;
  /** Date the cited fragment was read (YYYY-MM-DD). */
  readAt?: string;
  note?: string;
}

/** A citation with the referenced work resolved from the catalog. */
export interface ResolvedCitation extends Citation {
  work: Work;
  publication: Publication | null;
}

/** Heading extracted from the MDX body (used for navigation and search). */
export interface NoteHeading {
  id: string;
  label: string;
  level: 2 | 3;
}

/** A link in the sticky horizontal TOC under the note hero. */
export interface NoteTocItem {
  id: string;
  label: string;
}

/** Parsed frontmatter of a note.mdx file. TOC, reading time and search index are derived. */
export interface NoteFrontmatter {
  title: string;
  kicker?: string;
  lead: string;
  tags?: string[];
  citations: Citation[];
  updatedAt?: string;
}

/** Fully resolved note metadata used by the library and the reader. */
export interface NoteMeta {
  slug: string;
  title: string;
  kicker: string;
  lead: string;
  tags: string[];
  updatedAt: string;
  readingTime: number;
  headings: NoteHeading[];
  toc: NoteTocItem[];
  citations: ResolvedCitation[];
}

/** A loaded note: metadata + raw MDX body (without frontmatter). */
export interface Note {
  meta: NoteMeta;
  body: string;
}

/** Library grouping source: a book (work) or an article publication. */
export type NoteSourceKind = "book" | "publication";

/** One article work (or a single book) inside a source with its notes. */
export interface NoteSourceWork {
  id: string;
  title: string;
  url?: string;
  publishedAt?: string;
  notes: NoteMeta[];
}

/** A shelf card in the Notes library with its notes grouped underneath. */
export interface NoteSourceGroup {
  /** URL-safe key: `book:<workId>` or `publication:<publicationId>`. */
  key: string;
  kind: NoteSourceKind;
  id: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  year?: number;
  about?: string;
  url?: string;
  /** All notes for this source (book: ordered by chapter; publication: by work). */
  notes: NoteMeta[];
  /** Article works for publications; empty for books. */
  works: NoteSourceWork[];
  updatedAt?: string;
}

/** App-side search payload for one note (body text is derived from MDX). */
export interface NoteSearchEntry {
  slug: string;
  headings: string[];
  text: string;
}

/** Result of running the content validation. */
export interface NotesValidationResult {
  errors: string[];
  warnings: string[];
}
