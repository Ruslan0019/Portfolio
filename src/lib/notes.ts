/**
 * Server-side library for the Notes (/notes) personal library.
 *
 * Content is stored as static files in the repository
 * (content/notes/<slug>/meta.json + content.html) and is read at build time.
 * There is no backend or database involved.
 *
 * All functions here run on the server (Node). Call them from Server
 * Components / generateStaticParams only.
 */

import fs from "fs";
import path from "path";
import { parse, HTMLElement } from "node-html-parser";
import type {
  Note,
  NoteBodyBlock,
  NoteMeta,
  NoteSlug,
  PrevNext,
  SearchIndexEntry,
  SearchResult,
} from "@/types/notes";

const CONTENT_ROOT = path.join(process.cwd(), "content/notes");

/** Absolute directory for a note slug. */
export function getNoteDir(slug: NoteSlug): string {
  return path.join(CONTENT_ROOT, slug);
}

/** Read a note's metadata + raw HTML content. Returns null if missing. */
export function readNote(slug: NoteSlug): Note | null {
  const dir = getNoteDir(slug);
  const metaPath = path.join(dir, "meta.json");
  const contentPath = path.join(dir, "content.html");

  if (!fs.existsSync(metaPath) || !fs.existsSync(contentPath)) {
    return null;
  }

  const meta: NoteMeta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  const contentHtml: string = fs.readFileSync(contentPath, "utf8");

  return { meta, contentHtml };
}

/**
 * Split content.html into its top-level blocks (sections + note footer div)
 * so the reader page can render the exact cheatsheet structure as siblings.
 */
export function parseNoteBody(contentHtml: string): NoteBodyBlock[] {
  const root = parse(contentHtml);
  const blocks: NoteBodyBlock[] = [];

  for (const node of root.childNodes) {
    if (!(node instanceof HTMLElement)) continue;
    const tag = node.tagName.toLowerCase();
    if (tag !== "section" && tag !== "div") continue;

    blocks.push({
      tag,
      id: node.getAttribute("id") ?? null,
      className: node.getAttribute("class") ?? null,
      html: node.innerHTML,
    });
  }

  return blocks;
}

/** List all notes, sorted by chapter then title. */
export function listNotes(): NoteMeta[] {
  const dirs = fs
    .readdirSync(CONTENT_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  const notes: NoteMeta[] = [];
  for (const slug of dirs) {
    const note = readNote(slug);
    if (note) notes.push(note.meta);
  }

  notes.sort((a, b) => a.chapter - b.chapter || a.title.localeCompare(b.title));
  return notes;
}

/** Lower-case and collapse whitespace for search matching. */
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Build the client-side search index from all notes. */
export function buildSearchIndex(): SearchIndexEntry[] {
  return listNotes().map((meta) => {
    const note = readNote(meta.slug);
    const bodyText = note ? extractVisibleText(note.contentHtml) : "";

    const text = normalize(
      [meta.title, meta.kicker, meta.book, ...meta.tags, bodyText]
        .join(" ")
    );

    return {
      slug: meta.slug,
      title: meta.title,
      kicker: meta.kicker,
      book: meta.book,
      chapter: meta.chapter,
      chapterTitle: meta.chapterTitle,
      tags: meta.tags,
      sections: meta.sections.map(({ id, title }) => ({ id, title })),
      text,
    };
  });
}

/** Extract visible text from HTML (for search indexing). */
function extractVisibleText(html: string): string {
  const root = parse(html);
  return root.innerText.replace(/\s+/g, " ");
}

/**
 * Search notes by query. Returns matches ranked by where the query appears
 * (title > section > tags > body) with a short highlighted snippet.
 */
export function searchNotes(
  query: string,
  index: SearchIndexEntry[]
): SearchResult[] {
  const q = normalize(query);
  if (!q) return [];

  const terms = q.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const entry of index) {
    const titleNorm = normalize(entry.title);
    const kickerNorm = normalize(entry.kicker);
    const text = entry.text;

    let score = 0;
    let sectionId: string | null = null;
    let matchSource = "";

    // Title match scores highest.
    if (terms.some((t) => titleNorm.includes(t))) score += 50;
    else if (titleNorm.includes(q)) score += 40;

    // Section title match.
    for (const section of entry.sections) {
      const st = normalize(section.title);
      if (terms.some((t) => st.includes(t))) {
        score += 25;
        sectionId = section.id;
        matchSource = section.title;
        break;
      }
    }

    // Tag match.
    if (entry.tags.some((tag) => terms.some((t) => normalize(tag).includes(t))))
      score += 15;

    // Body text match (prefix/fuzzy).
    const bodyHits = terms.filter((t) => text.includes(t)).length;
    if (bodyHits > 0) score += bodyHits * 2;

    if (score === 0) continue;

    results.push({
      slug: entry.slug,
      title: entry.title,
      kicker: entry.kicker,
      chapter: entry.chapter,
      chapterTitle: entry.chapterTitle,
      book: entry.book,
      sections: entry.sections,
      sectionId,
      snippet: buildSnippet(text, q, matchSource || entry.title),
    });
  }

  results.sort((a, b) => b.snippet.length - a.snippet.length || 0); // stable-ish
  return results;
}

/** Build a short snippet around the first match, wrapping matches in <mark>. */
function buildSnippet(text: string, query: string, anchor: string): string {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(query.toLowerCase());
  const start = Math.max(0, idx - 60);
  const end = Math.min(text.length, idx + 120);
  let snippet = text.slice(start, end);
  snippet = snippet.replace(
    new RegExp(`(${escapeRegExp(query)})`, "gi"),
    "<mark>$1</mark>"
  );
  return (start > 0 ? "…" : "") + snippet + (end < text.length ? "…" : "");
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Prev/next navigation for a note, ordered like listNotes(). */
export function getPrevNext(slug: NoteSlug): PrevNext {
  const notes = listNotes();
  const index = notes.findIndex((n) => n.slug === slug);
  if (index === -1) return { prev: null, next: null };

  return {
    prev: notes[index - 1]
      ? { slug: notes[index - 1].slug, title: notes[index - 1].title }
      : null,
    next: notes[index + 1]
      ? { slug: notes[index + 1].slug, title: notes[index + 1].title }
      : null,
  };
}

/** URL for a note section anchor. */
export function noteSectionUrl(slug: NoteSlug, sectionId: string): string {
  return `/notes/${slug}#${sectionId}`;
}
