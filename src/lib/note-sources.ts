/**
 * Client-safe grouping of notes into library "sources":
 * - a book (one card per cited book work);
 * - an article publication / blog (one card per publication, with its
 *   article works grouped underneath).
 *
 * A note belongs to the source of its primary citation (`citations[0]`);
 * secondary citations never move a note into another source.
 */

import type {
  NoteMeta,
  NoteSourceGroup,
  NoteSourceWork,
  ResolvedCitation,
} from "@/types/notes";

function primaryCitation(note: NoteMeta): ResolvedCitation | null {
  return note.citations[0] ?? null;
}

/** URL-safe key of the primary source (`book:...`, `publication:...`, `work:...`). */
export function noteSourceKey(note: NoteMeta): string | null {
  const primary = primaryCitation(note);
  if (!primary) return null;
  if (primary.work.type === "book") return `book:${primary.work.id}`;
  if (primary.publication) return `publication:${primary.publication.id}`;
  return `work:${primary.work.id}`;
}

function compareNotesByChapter(a: NoteMeta, b: NoteMeta): number {
  const ca = a.citations[0]?.locator?.chapter;
  const cb = b.citations[0]?.locator?.chapter;
  if (ca !== undefined && cb !== undefined && ca !== cb) return ca - cb;
  if (ca !== undefined && cb === undefined) return -1;
  if (ca === undefined && cb !== undefined) return 1;
  return a.title.localeCompare(b.title);
}

function compareWorks(a: NoteSourceWork, b: NoteSourceWork): number {
  if (a.publishedAt && b.publishedAt && a.publishedAt !== b.publishedAt) {
    return b.publishedAt.localeCompare(a.publishedAt);
  }
  if (a.publishedAt && !b.publishedAt) return -1;
  if (!a.publishedAt && b.publishedAt) return 1;
  return a.title.localeCompare(b.title);
}

function latestUpdatedAt(notes: NoteMeta[]): string | undefined {
  let latest: string | undefined;
  for (const note of notes) {
    if (!note.updatedAt) continue;
    if (!latest || note.updatedAt > latest) latest = note.updatedAt;
  }
  return latest;
}

/** Group notes by the source of their primary citation. Books first, then publications. */
export function groupNotesBySource(notes: NoteMeta[]): NoteSourceGroup[] {
  const groups = new Map<string, NoteSourceGroup>();

  for (const note of notes) {
    const primary = primaryCitation(note);
    if (!primary) continue;
    const { work, publication } = primary;

    if (work.type === "book") {
      const key = `book:${work.id}`;
      let group = groups.get(key);
      if (!group) {
        group = {
          key,
          kind: "book",
          id: work.id,
          title: work.title,
          subtitle: work.subtitle,
          authors: work.authors,
          publisher: work.publisher,
          year: work.year,
          url: work.url,
          notes: [],
          works: [],
        };
        groups.set(key, group);
      }
      group.notes.push(note);
      continue;
    }

    const key = publication
      ? `publication:${publication.id}`
      : `work:${work.id}`;
    let group = groups.get(key);
    if (!group) {
      group = publication
        ? {
            key,
            kind: "publication",
            id: publication.id,
            title: publication.name,
            authors: publication.author
              ? [publication.author]
              : work.authors,
            about: publication.about,
            url: publication.url,
            notes: [],
            works: [],
          }
        : {
            key,
            kind: "publication",
            id: work.id,
            title: work.title,
            authors: work.authors,
            url: work.url,
            notes: [],
            works: [],
          };
      groups.set(key, group);
    }
    group.notes.push(note);

    let workGroup = group.works.find((item) => item.id === work.id);
    if (!workGroup) {
      workGroup = {
        id: work.id,
        title: work.title,
        url: work.url,
        publishedAt: work.publishedAt,
        notes: [],
      };
      group.works.push(workGroup);
    }
    workGroup.notes.push(note);
  }

  const result = Array.from(groups.values());
  for (const group of result) {
    if (group.kind === "book") {
      group.notes.sort(compareNotesByChapter);
    } else {
      group.works.sort(compareWorks);
      for (const work of group.works) {
        work.notes.sort(compareNotesByChapter);
      }
      group.notes.sort(compareNotesByChapter);
    }
    group.updatedAt = latestUpdatedAt(group.notes);
  }

  return result.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "book" ? -1 : 1;
    return a.title.localeCompare(b.title);
  });
}

/** Human-readable source metadata line (authors · publisher · year). */
export function sourceMetaParts(source: NoteSourceGroup): string[] {
  if (source.kind === "book") {
    return [
      source.authors.join(", "),
      source.publisher ?? "",
      source.year ? String(source.year) : "",
    ].filter(Boolean);
  }
  return source.authors.filter(Boolean);
}
