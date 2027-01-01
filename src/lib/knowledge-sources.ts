/**
 * Client-safe grouping of knowledge entries into library "sources":
 * - a book (one card per cited book work);
 * - an article publication / blog (one card per publication, with its
 *   article works grouped underneath).
 *
 * A knowledge entry belongs to the source of its primary citation (`citations[0]`);
 * secondary citations never move an entry into another source.
 */

import type {
  KnowledgeMeta,
  KnowledgeSourceGroup,
  KnowledgeSourceWork,
  ResolvedCitation,
} from "@/types/knowledge";

function primaryCitation(entry: KnowledgeMeta): ResolvedCitation | null {
  return entry.citations[0] ?? null;
}

/** URL-safe key of the primary source (`book:...`, `publication:...`, `work:...`). */
export function knowledgeSourceKey(entry: KnowledgeMeta): string | null {
  const primary = primaryCitation(entry);
  if (!primary) return null;
  if (primary.work.type === "book") return `book:${primary.work.id}`;
  if (primary.publication) return `publication:${primary.publication.id}`;
  return `work:${primary.work.id}`;
}

/**
 * Locale-independent text comparison. `localeCompare` without an explicit locale
 * depends on the runtime (Node vs browser give different orders for mixed
 * Latin/Cyrillic titles), which breaks SSR hydration when sorting runs on both sides.
 */
function compareText(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function compareKnowledgeEntriesByChapter(a: KnowledgeMeta, b: KnowledgeMeta): number {
  const ca = a.citations[0]?.locator?.chapter;
  const cb = b.citations[0]?.locator?.chapter;
  if (ca !== undefined && cb !== undefined && ca !== cb) return ca - cb;
  if (ca !== undefined && cb === undefined) return -1;
  if (ca === undefined && cb !== undefined) return 1;
  return compareText(a.title, b.title);
}

function compareWorks(a: KnowledgeSourceWork, b: KnowledgeSourceWork): number {
  if (a.publishedAt && b.publishedAt && a.publishedAt !== b.publishedAt) {
    return compareText(b.publishedAt, a.publishedAt);
  }
  if (a.publishedAt && !b.publishedAt) return -1;
  if (!a.publishedAt && b.publishedAt) return 1;
  return compareText(a.title, b.title);
}

function latestUpdatedAt(entries: KnowledgeMeta[]): string | undefined {
  let latest: string | undefined;
  for (const entry of entries) {
    if (!entry.updatedAt) continue;
    if (!latest || entry.updatedAt > latest) latest = entry.updatedAt;
  }
  return latest;
}

/** Group knowledge entries by the source of their primary citation. Books first, then publications. */
export function groupKnowledgeBySource(entries: KnowledgeMeta[]): KnowledgeSourceGroup[] {
  const groups = new Map<string, KnowledgeSourceGroup>();

  for (const entry of entries) {
    const primary = primaryCitation(entry);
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
          entries: [],
          works: [],
        };
        groups.set(key, group);
      }
      group.entries.push(entry);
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
            entries: [],
            works: [],
          }
        : {
            key,
            kind: "publication",
            id: work.id,
            title: work.title,
            authors: work.authors,
            url: work.url,
            entries: [],
            works: [],
          };
      groups.set(key, group);
    }
    group.entries.push(entry);

    let workGroup = group.works.find((item) => item.id === work.id);
    if (!workGroup) {
      workGroup = {
        id: work.id,
        title: work.title,
        url: work.url,
        publishedAt: work.publishedAt,
        entries: [],
      };
      group.works.push(workGroup);
    }
    workGroup.entries.push(entry);
  }

  const result = Array.from(groups.values());
  for (const group of result) {
    if (group.kind === "book") {
      group.entries.sort(compareKnowledgeEntriesByChapter);
    } else {
      group.works.sort(compareWorks);
      for (const work of group.works) {
        work.entries.sort(compareKnowledgeEntriesByChapter);
      }
      group.entries.sort(compareKnowledgeEntriesByChapter);
    }
    group.updatedAt = latestUpdatedAt(group.entries);
  }

  return result.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "book" ? -1 : 1;
    return compareText(a.title, b.title);
  });
}

/** Human-readable source metadata line (authors · publisher · year). */
export function sourceMetaParts(source: KnowledgeSourceGroup): string[] {
  if (source.kind === "book") {
    return [
      source.authors.join(", "),
      source.publisher ?? "",
      source.year ? String(source.year) : "",
    ].filter(Boolean);
  }
  return source.authors.filter(Boolean);
}
