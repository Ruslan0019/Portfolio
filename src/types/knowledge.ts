/**
 * Domain types for the Knowledge Base (/knowledge) personal library.
 *
 * A knowledge entry is a standalone MDX file (content/knowledge/<slug>/note.mdx) with
 * frontmatter. External works (books, articles) live in the catalog under
 * content/catalog/ and are referenced from the entry, never copied into it.
 */

export type KnowledgeSlug = string;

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

/** Where in a work a knowledge entry came from. Used for verification. */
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
export interface KnowledgeEntryHeading {
  id: string;
  label: string;
  level: 2 | 3;
}

/** A link in the sticky horizontal TOC under the knowledge entry hero. */
export interface KnowledgeEntryTocItem {
  id: string;
  label: string;
}

/** Parsed frontmatter of a note.mdx file. TOC, reading time and search index are derived. */
export interface KnowledgeEntryFrontmatter {
  title: string;
  kicker?: string;
  lead: string;
  tags?: string[];
  citations: Citation[];
  updatedAt?: string;
}

/** Fully resolved knowledge entry metadata used by the library and the reader. */
export interface KnowledgeMeta {
  slug: string;
  title: string;
  kicker: string;
  lead: string;
  tags: string[];
  updatedAt: string;
  readingTime: number;
  headings: KnowledgeEntryHeading[];
  toc: KnowledgeEntryTocItem[];
  citations: ResolvedCitation[];
}

/** A loaded knowledge entry: metadata + raw MDX body (without frontmatter). */
export interface KnowledgeEntry {
  meta: KnowledgeMeta;
  body: string;
}

/** Library grouping source: a book (work) or an article publication. */
export type KnowledgeSourceKind = "book" | "publication";

/** One article work (or a single book) inside a source with its knowledge entries. */
export interface KnowledgeSourceWork {
  id: string;
  title: string;
  url?: string;
  publishedAt?: string;
  entries: KnowledgeMeta[];
}

/** A shelf card in the Knowledge Base library with its entries grouped underneath. */
export interface KnowledgeSourceGroup {
  /** URL-safe key: `book:<workId>` or `publication:<publicationId>`. */
  key: string;
  kind: KnowledgeSourceKind;
  id: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  year?: number;
  about?: string;
  url?: string;
  /** All knowledge entries for this source (book: ordered by chapter; publication: by work). */
  entries: KnowledgeMeta[];
  /** Article works for publications; empty for books. */
  works: KnowledgeSourceWork[];
  updatedAt?: string;
}

/** App-side search payload for one knowledge entry (body text is derived from MDX). */
export interface KnowledgeSearchEntry {
  slug: string;
  headings: string[];
  text: string;
}

/** Result of running the content validation. */
export interface KnowledgeValidationResult {
  errors: string[];
  warnings: string[];
}
