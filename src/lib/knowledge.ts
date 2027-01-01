/**
 * Server-side library for the Knowledge Base (/knowledge) personal library.
 *
 * Content is stored as MDX files with frontmatter:
 *   content/knowledge/<slug>/note.mdx
 *
 * External works (books, articles) live in the catalog:
 *   content/catalog/publications.json
 *   content/catalog/works/<work-id>.json
 *
 * A knowledge entry never stores the source book or article itself — only a citation
 * pointing to a work card (and optionally a locator: chapter, pages, URL).
 *
 * All functions here run on the server (Node). Call them from Server
 * Components / generateStaticParams / build scripts only.
 */

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type {
  Citation,
  CitationLocator,
  KnowledgeEntry,
  KnowledgeEntryFrontmatter,
  KnowledgeEntryHeading,
  KnowledgeMeta,
  KnowledgeValidationResult,
  KnowledgeSearchEntry,
  KnowledgeEntryTocItem,
  Publication,
  ResolvedCitation,
  Work,
} from "@/types/knowledge";
import {
  estimateReadingTime,
  extractHeadings,
  mdxToPlainText,
  stripCode,
} from "@/lib/note-remark";

const PROJECT_ROOT = process.cwd();
const CONTENT_ROOT = path.join(PROJECT_ROOT, "content");
const CATALOG_ROOT = path.join(CONTENT_ROOT, "catalog");
const PUBLICATIONS_PATH = path.join(CATALOG_ROOT, "publications.json");
const WORKS_ROOT = path.join(CATALOG_ROOT, "works");
const KNOWLEDGE_ROOT = path.join(CONTENT_ROOT, "knowledge");
const PUBLIC_ROOT = path.join(PROJECT_ROOT, "public");

export const KNOWLEDGE_FILE = "note.mdx";

export const ALLOWED_MDX_COMPONENTS = [
  "Algo",
  "Algos",
  "Callout",
  "Card",
  "Checklist",
  "Decisions",
  "Figure",
  "Formula",
  "Formulas",
  "Grid",
  "Kicker",
  "List",
  "Loop",
  "LoopNote",
  "LoopStep",
  "Node",
  "Nodes",
  "Note",
  "Plane",
  "Rules",
  "Stack",
  "Stat",
  "Stats",
  "Step",
  "Steps",
  "Sub",
  "Tools",
  "ToolCard",
] as const;

const ALLOWED_FRONTMATTER_KEYS = new Set([
  "title",
  "kicker",
  "lead",
  "tags",
  "citations",
  "updatedAt",
]);

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_QUOTE_LENGTH = 280;

interface Catalog {
  publications: Map<string, Publication>;
  works: Map<string, Work>;
}

interface LoadedKnowledgeEntryResult {
  entry: KnowledgeEntry | null;
  errors: string[];
  warnings: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function rel(filePath: string): string {
  return path.relative(PROJECT_ROOT, filePath).replace(/\\/g, "/");
}

function readJsonFile(filePath: string): unknown {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

/** Absolute directory for a knowledge entry slug. */
export function getKnowledgeDir(slug: string): string {
  return path.join(KNOWLEDGE_ROOT, slug);
}

export function isValidKnowledgeSlug(slug: string): boolean {
  return SLUG_RE.test(slug);
}

export function getPublications(): Publication[] {
  if (!fs.existsSync(PUBLICATIONS_PATH)) return [];
  const raw = readJsonFile(PUBLICATIONS_PATH);
  return Array.isArray(raw) ? (raw as Publication[]) : [];
}

export function getWorks(): Work[] {
  if (!fs.existsSync(WORKS_ROOT)) return [];
  const works: Work[] = [];
  for (const entry of fs.readdirSync(WORKS_ROOT, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    const raw = readJsonFile(path.join(WORKS_ROOT, entry.name));
    if (isRecord(raw)) works.push(raw as unknown as Work);
  }
  return works.sort((a, b) => a.id.localeCompare(b.id));
}

function buildCatalog(): Catalog {
  const publications = new Map<string, Publication>();
  for (const publication of getPublications()) {
    if (publication && isNonEmptyString(publication.id)) {
      publications.set(publication.id, publication);
    }
  }

  const works = new Map<string, Work>();
  for (const work of getWorks()) {
    if (work && isNonEmptyString(work.id)) {
      works.set(work.id, work);
    }
  }

  return { publications, works };
}

function parseLocator(
  raw: unknown,
  where: string,
  errors: string[]
): CitationLocator | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (!isRecord(raw)) {
    errors.push(`${where}: locator must be an object`);
    return undefined;
  }

  const locator: CitationLocator = {};

  if (raw.chapter !== undefined) {
    if (typeof raw.chapter !== "number" || !Number.isInteger(raw.chapter) || raw.chapter <= 0) {
      errors.push(`${where}: locator.chapter must be a positive integer`);
    } else {
      locator.chapter = raw.chapter;
    }
  }
  if (raw.chapterTitle !== undefined) {
    if (!isNonEmptyString(raw.chapterTitle)) {
      errors.push(`${where}: locator.chapterTitle must be a non-empty string`);
    } else {
      locator.chapterTitle = raw.chapterTitle.trim();
    }
  }
  if (raw.section !== undefined) {
    if (!isNonEmptyString(raw.section)) {
      errors.push(`${where}: locator.section must be a non-empty string`);
    } else {
      locator.section = raw.section.trim();
    }
  }
  if (raw.pages !== undefined) {
    if (!isNonEmptyString(raw.pages)) {
      errors.push(`${where}: locator.pages must be a non-empty string`);
    } else {
      locator.pages = raw.pages.trim();
    }
  }

  return locator;
}

function parseCitation(
  raw: unknown,
  where: string,
  errors: string[]
): Citation | null {
  if (!isRecord(raw)) {
    errors.push(`${where}: citation must be an object`);
    return null;
  }
  if (!isNonEmptyString(raw.workId)) {
    errors.push(`${where}: workId is required`);
    return null;
  }

  const citation: Citation = { workId: raw.workId.trim() };
  const locator = parseLocator(raw.locator, `${where}.locator`, errors);
  if (locator) citation.locator = locator;
  if (raw.quote !== undefined) {
    if (!isNonEmptyString(raw.quote)) {
      errors.push(`${where}: quote must be a non-empty string`);
    } else if (raw.quote.trim().length > MAX_QUOTE_LENGTH) {
      errors.push(
        `${where}: quote must be at most ${MAX_QUOTE_LENGTH} characters`
      );
    } else {
      citation.quote = raw.quote.trim();
    }
  }
  if (raw.readAt !== undefined) {
    if (typeof raw.readAt !== "string" || !DATE_RE.test(raw.readAt)) {
      errors.push(`${where}: readAt must be YYYY-MM-DD`);
    } else {
      citation.readAt = raw.readAt;
    }
  }
  if (raw.note !== undefined) {
    if (!isNonEmptyString(raw.note)) {
      errors.push(`${where}: note must be a non-empty string`);
    } else {
      citation.note = raw.note.trim();
    }
  }
  return citation;
}

function parseFrontmatter(
  raw: unknown,
  file: string
): { value: KnowledgeEntryFrontmatter | null; errors: string[] } {
  const errors: string[] = [];
  if (!isRecord(raw)) {
    return { value: null, errors: [`${file}: frontmatter must be an object`] };
  }

  for (const key of Object.keys(raw)) {
    if (!ALLOWED_FRONTMATTER_KEYS.has(key)) {
      errors.push(
        `${file}: unknown frontmatter key "${key}" (TOC, sections and reading time are derived automatically)`
      );
    }
  }

  if (!isNonEmptyString(raw.title)) errors.push(`${file}: title is required`);
  if (!isNonEmptyString(raw.lead)) errors.push(`${file}: lead is required`);
  if (raw.kicker !== undefined && !isNonEmptyString(raw.kicker)) {
    errors.push(`${file}: kicker must be a non-empty string`);
  }
  if (raw.updatedAt !== undefined) {
    if (typeof raw.updatedAt !== "string" || !DATE_RE.test(raw.updatedAt)) {
      errors.push(`${file}: updatedAt must be YYYY-MM-DD`);
    }
  }

  const tags: string[] = [];
  if (raw.tags !== undefined) {
    if (!Array.isArray(raw.tags)) {
      errors.push(`${file}: tags must be an array of strings`);
    } else {
      raw.tags.forEach((tag, index) => {
        if (!isNonEmptyString(tag)) {
          errors.push(`${file}: tags[${index}] must be a non-empty string`);
        } else {
          tags.push(tag.trim());
        }
      });
    }
  }

  const citations: Citation[] = [];
  if (!Array.isArray(raw.citations) || raw.citations.length === 0) {
    errors.push(`${file}: citations must be a non-empty array`);
  } else {
    raw.citations.forEach((item, index) => {
      const citation = parseCitation(item, `${file}: citations[${index}]`, errors);
      if (citation) citations.push(citation);
    });
  }

  if (errors.length > 0) return { value: null, errors };

  return {
    value: {
      title: (raw.title as string).trim(),
      kicker: typeof raw.kicker === "string" ? raw.kicker.trim() : undefined,
      lead: (raw.lead as string).trim(),
      tags,
      citations,
      updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : undefined,
    },
    errors,
  };
}

function resolveCitations(
  citations: Citation[],
  catalog: Catalog,
  file: string
): { resolved: ResolvedCitation[]; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const resolved: ResolvedCitation[] = [];

  citations.forEach((citation, index) => {
    const work = catalog.works.get(citation.workId);
    if (!work) {
      errors.push(
        `${file}: citations[${index}] references unknown workId "${citation.workId}"`
      );
      return;
    }

    let publication: Publication | null = null;
    if (work.publicationId) {
      const found = catalog.publications.get(work.publicationId);
      if (!found) {
        errors.push(
          `${file}: work "${work.id}" references unknown publicationId "${work.publicationId}"`
        );
      } else {
        publication = found;
      }
    }

    if (work.type === "book") {
      const locator = citation.locator;
      const hasLocation = !!locator && (locator.chapter !== undefined || !!locator.pages);
      if (!hasLocation) {
        warnings.push(
          `${file}: book citation "${work.id}" has no chapter or pages locator (hard to verify)`
        );
      }
    }

    resolved.push({ ...citation, work, publication });
  });

  return { resolved, errors, warnings };
}

function buildToc(headings: KnowledgeEntryHeading[]): KnowledgeEntryTocItem[] {
  return headings
    .filter((heading) => heading.level === 2)
    .map((heading) => ({ id: heading.id, label: heading.label }));
}

function loadKnowledgeEntryResult(slug: string, catalog: Catalog): LoadedKnowledgeEntryResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isValidKnowledgeSlug(slug)) {
    return {
      entry: null,
      errors: [`Invalid knowledge entry slug "${slug}" (expected kebab-case ASCII)`],
      warnings,
    };
  }

  const filePath = path.join(getKnowledgeDir(slug), KNOWLEDGE_FILE);
  const file = rel(filePath);
  if (!fs.existsSync(filePath)) {
    return { entry: null, errors: [`${file}: file not found`], warnings };
  }

  let parsed: matter.GrayMatterFile<string>;
  try {
    parsed = matter(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    return {
      entry: null,
      errors: [`${file}: failed to parse frontmatter (${String(error)})`],
      warnings,
    };
  }

  const body = `${parsed.content.trim()}\n`;
  const frontmatterResult = parseFrontmatter(parsed.data, file);
  errors.push(...frontmatterResult.errors);
  if (!frontmatterResult.value) {
    return { entry: null, errors, warnings };
  }
  const fm = frontmatterResult.value;

  const citationResult = resolveCitations(fm.citations, catalog, file);
  errors.push(...citationResult.errors);
  warnings.push(...citationResult.warnings);

  const headings = extractHeadings(body);
  const seenHeadingIds = new Set<string>();
  for (const heading of headings) {
    if (seenHeadingIds.has(heading.id)) {
      errors.push(`${file}: duplicate heading id "${heading.id}"`);
    }
    seenHeadingIds.add(heading.id);
  }

  if (errors.length > 0) {
    return { entry: null, errors, warnings };
  }

  const primary = citationResult.resolved[0];
  const meta: KnowledgeMeta = {
    slug,
    title: fm.title,
    kicker: fm.kicker ?? "",
    lead: fm.lead,
    tags: fm.tags ?? [],
    updatedAt: fm.updatedAt ?? "",
    readingTime: estimateReadingTime(body),
    headings,
    toc: buildToc(headings),
    citations: citationResult.resolved,
  };

  if (!primary) {
    errors.push(`${file}: no resolved citations`);
    return { entry: null, errors, warnings };
  }

  return { entry: { meta, body }, errors, warnings };
}

/** All knowledge entry slugs (directories containing note.mdx), sorted for determinism. */
export function listKnowledgeSlugs(): string[] {
  if (!fs.existsSync(KNOWLEDGE_ROOT)) return [];
  return fs
    .readdirSync(KNOWLEDGE_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => isValidKnowledgeSlug(slug))
    .filter((slug) => fs.existsSync(path.join(KNOWLEDGE_ROOT, slug, KNOWLEDGE_FILE)))
    .sort((a, b) => a.localeCompare(b));
}

/** All knowledge entries with metadata resolved. Throws on invalid content. */
export function listKnowledge(): KnowledgeMeta[] {
  const catalog = buildCatalog();
  const entries: KnowledgeMeta[] = [];
  const errors: string[] = [];

  for (const slug of listKnowledgeSlugs()) {
    const result = loadKnowledgeEntryResult(slug, catalog);
    if (result.errors.length > 0 || !result.entry) {
      errors.push(...result.errors);
      continue;
    }
    entries.push(result.entry.meta);
  }

  if (errors.length > 0) {
    throw new Error(`Invalid knowledge entries content:\n- ${errors.join("\n- ")}`);
  }

  entries.sort((a, b) => a.title.localeCompare(b.title));
  return entries;
}

/**
 * Search payload for the client-side library search: one entry per knowledge entry with
 * its headings and plain body text derived from MDX at build time.
 */
export function buildSearchIndex(): KnowledgeSearchEntry[] {
  const catalog = buildCatalog();
  const entries: KnowledgeSearchEntry[] = [];
  const errors: string[] = [];

  for (const slug of listKnowledgeSlugs()) {
    const result = loadKnowledgeEntryResult(slug, catalog);
    if (result.errors.length > 0 || !result.entry) {
      errors.push(...result.errors);
      continue;
    }
    entries.push({
      slug,
      headings: result.entry.meta.headings.map((heading) => heading.label),
      text: mdxToPlainText(result.entry.body),
    });
  }

  if (errors.length > 0) {
    throw new Error(`Invalid knowledge entries content:\n- ${errors.join("\n- ")}`);
  }

  return entries;
}

/** Read a single knowledge entry by slug. Returns null only when the slug/entry is missing. */
export function readKnowledge(slug: string): KnowledgeEntry | null {
  if (!isValidKnowledgeSlug(slug)) return null;
  const filePath = path.join(getKnowledgeDir(slug), KNOWLEDGE_FILE);
  if (!fs.existsSync(filePath)) return null;

  const catalog = buildCatalog();
  const result = loadKnowledgeEntryResult(slug, catalog);
  if (result.errors.length > 0 || !result.entry) {
    throw new Error(`Invalid knowledge entry "${slug}":\n- ${result.errors.join("\n- ")}`);
  }
  return result.entry;
}

function validateCatalog(
  errors: string[],
  warnings: string[]
): Catalog {
  const publications = new Map<string, Publication>();

  if (!fs.existsSync(PUBLICATIONS_PATH)) {
    errors.push("content/catalog/publications.json: file not found");
  } else {
    let raw: unknown;
    try {
      raw = readJsonFile(PUBLICATIONS_PATH);
    } catch (error) {
      errors.push(`content/catalog/publications.json: invalid JSON (${String(error)})`);
      raw = null;
    }
    if (raw !== null) {
      if (!Array.isArray(raw)) {
        errors.push("content/catalog/publications.json: expected an array");
      } else {
        raw.forEach((item, index) => {
          const where = `content/catalog/publications.json[${index}]`;
          if (!isRecord(item)) {
            errors.push(`${where}: expected an object`);
            return;
          }
          if (!isNonEmptyString(item.id) || !SLUG_RE.test(item.id)) {
            errors.push(`${where}: id must be kebab-case`);
          } else if (publications.has(item.id)) {
            errors.push(`${where}: duplicate publication id "${item.id}"`);
          }
          if (!isNonEmptyString(item.name)) errors.push(`${where}: name is required`);
          if (!isHttpUrl(item.url)) errors.push(`${where}: url must be http(s)`);
          if (item.author !== undefined && !isNonEmptyString(item.author)) {
            errors.push(`${where}: author must be a non-empty string`);
          }
          if (item.about !== undefined && !isNonEmptyString(item.about)) {
            errors.push(`${where}: about must be a non-empty string`);
          }
          if (isNonEmptyString(item.id) && SLUG_RE.test(item.id)) {
            publications.set(item.id, item as unknown as Publication);
          }
        });
      }
    }
  }

  const works = new Map<string, Work>();
  if (!fs.existsSync(WORKS_ROOT)) {
    warnings.push("content/catalog/works: directory not found");
  } else {
    const files = fs
      .readdirSync(WORKS_ROOT, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".json"));
    for (const entry of files) {
      const filePath = path.join(WORKS_ROOT, entry.name);
      const file = rel(filePath);
      let raw: unknown;
      try {
        raw = readJsonFile(filePath);
      } catch (error) {
        errors.push(`${file}: invalid JSON (${String(error)})`);
        continue;
      }
      if (!isRecord(raw)) {
        errors.push(`${file}: expected an object`);
        continue;
      }

      if (!isNonEmptyString(raw.id) || !SLUG_RE.test(raw.id)) {
        errors.push(`${file}: id must be kebab-case`);
        continue;
      }
      if (`${raw.id}.json` !== entry.name) {
        errors.push(`${file}: id "${raw.id}" must match the file name`);
      }
      if (works.has(raw.id)) {
        errors.push(`${file}: duplicate work id "${raw.id}"`);
      }
      if (raw.type !== "book" && raw.type !== "article") {
        errors.push(`${file}: type must be "book" or "article"`);
      }
      if (!isNonEmptyString(raw.title)) errors.push(`${file}: title is required`);
      if (
        !Array.isArray(raw.authors) ||
        raw.authors.length === 0 ||
        !raw.authors.every((author) => isNonEmptyString(author))
      ) {
        errors.push(`${file}: authors must be a non-empty array of strings`);
      }
      if (raw.url !== undefined && !isHttpUrl(raw.url)) {
        errors.push(`${file}: url must be http(s)`);
      }
      if (raw.type === "article") {
        if (!isHttpUrl(raw.url)) errors.push(`${file}: article url is required (http(s))`);
        if (raw.publishedAt !== undefined && (typeof raw.publishedAt !== "string" || !DATE_RE.test(raw.publishedAt))) {
          errors.push(`${file}: publishedAt must be YYYY-MM-DD`);
        }
        if (!isNonEmptyString(raw.publicationId) || !publications.has(raw.publicationId)) {
          errors.push(
            `${file}: article publicationId is required and must reference publications.json ("${String(raw.publicationId)}")`
          );
        }
      }
      if (raw.type === "book" && raw.year !== undefined) {
        if (typeof raw.year !== "number" || !Number.isInteger(raw.year)) {
          errors.push(`${file}: year must be an integer`);
        }
      }
      if (raw.publicationId !== undefined && raw.type === "book") {
        warnings.push(`${file}: publicationId is only used for articles`);
      }
      if (isNonEmptyString(raw.id) && (raw.type === "book" || raw.type === "article")) {
        works.set(raw.id, raw as unknown as Work);
      }
    }
  }

  return { publications, works };
}

function validateContent(
  slug: string,
  file: string,
  body: string,
  entriesBySlug: Map<string, { headings: Set<string>; body: string }>,
  errors: string[]
): void {
  // Code spans/blocks are data, and `{#anchor}` on headings is a supported
  // heading-id suffix — neither counts as raw HTML/JSX/expression syntax.
  const noCode = stripCode(body).replace(/\\?\{#[A-Za-z0-9][\w-]*\\?\}/g, "");

  const rawHtml = noCode.match(/<\/?[a-z][a-z0-9-]*(?=[\s/>])/g);
  if (rawHtml) {
    errors.push(
      `${file}: raw HTML is not allowed in note.mdx (found ${rawHtml.slice(0, 3).join(", ")})`
    );
  }

  const allowed = new Set<string>(ALLOWED_MDX_COMPONENTS);
  const componentNames = new Set<string>();
  for (const match of noCode.matchAll(/<\/?([A-Z][A-Za-z0-9]*)\b/g)) {
    componentNames.add(match[1]);
  }
  for (const name of componentNames) {
    if (!allowed.has(name)) {
      errors.push(`${file}: unknown MDX component <${name}>`);
    }
  }

  if (/^\s*(import|export)\s/m.test(noCode)) {
    errors.push(`${file}: import/export statements are not allowed in note.mdx`);
  }

  const braces = noCode.match(/[{}]/g);
  if (braces) {
    errors.push(
      `${file}: unescaped { or } in MDX text; wrap in code or use &#123; / &#125;`
    );
  }

  if (!body.trim()) {
    errors.push(`${file}: note body is empty`);
  }

  // Referenced assets must exist in public/.
  const assetRefs = new Set<string>();
  for (const match of body.matchAll(/(?:src)=["'](\/[^"'#?]+)(?:[?#][^"']*)?["']/g)) {
    assetRefs.add(match[1]);
  }
  for (const match of body.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)\)/g)) {
    assetRefs.add(match[1].split(/[?#]/)[0]);
  }
  for (const ref of assetRefs) {
    if (ref.startsWith("/knowledge/") || ref.startsWith("/assets/")) {
      const clean = decodeURIComponent(ref).replace(/^\/+/, "");
      if (clean.includes("..")) {
        errors.push(`${file}: invalid asset path "${ref}"`);
        continue;
      }
      const assetPath = path.join(PUBLIC_ROOT, clean);
      if (!fs.existsSync(assetPath)) {
        errors.push(`${file}: referenced asset not found: public/${clean}`);
      }
    }
  }

  // Internal note links: /knowledge/<slug> and /knowledge/<slug>#<anchor>.
  for (const match of body.matchAll(/\]\((\/knowledge\/[^)\s]+)\)/g)) {
    const href = match[1];
    const withoutPrefix = href.replace(/^\/knowledge\//, "");
    const hashIndex = withoutPrefix.indexOf("#");
    const rawSlug = hashIndex >= 0 ? withoutPrefix.slice(0, hashIndex) : withoutPrefix;
    const anchor = hashIndex >= 0 ? withoutPrefix.slice(hashIndex + 1) : null;
    let targetSlug: string;
    let targetAnchor: string | null;
    try {
      targetSlug = decodeURIComponent(rawSlug);
      targetAnchor = anchor ? decodeURIComponent(anchor) : null;
    } catch {
      errors.push(`${file}: invalid internal link "${href}"`);
      continue;
    }
    const target = entriesBySlug.get(targetSlug);
    if (!target) {
      errors.push(`${file}: internal link points to unknown note "${targetSlug}"`);
    } else if (targetAnchor && !target.headings.has(targetAnchor)) {
      errors.push(
        `${file}: internal link points to unknown anchor "/knowledge/${targetSlug}#${targetAnchor}"`
      );
    }
  }
}

/**
 * Validate the whole Knowledge Base content set (catalogs + entries + MDX rules).
 * Used by `npm run knowledge:check` before build.
 */
export function validateKnowledge(): KnowledgeValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const catalog = validateCatalog(errors, warnings);

  const slugs = fs.existsSync(KNOWLEDGE_ROOT)
    ? fs
        .readdirSync(KNOWLEDGE_ROOT, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort((a, b) => a.localeCompare(b))
    : [];

  // Collect headings first so internal links can be checked in a second pass.
  const entriesInfo = new Map<string, { headings: Set<string>; body: string }>();
  const parsedEntries = new Map<
    string,
    {
      file: string;
      frontmatter: KnowledgeEntryFrontmatter;
      body: string;
      headings: KnowledgeEntryHeading[];
      citations: Citation[];
    }
  >();

  for (const slug of slugs) {
    const dir = getKnowledgeDir(slug);
    const file = rel(path.join(dir, KNOWLEDGE_FILE));
    if (!isValidKnowledgeSlug(slug)) {
      errors.push(`${rel(dir)}: invalid directory name (expected kebab-case ASCII)`);
    }
    for (const legacy of ["content.html", "meta.json"]) {
      if (fs.existsSync(path.join(dir, legacy))) {
        errors.push(`${rel(path.join(dir, legacy))}: legacy HTML-format file is not allowed`);
      }
    }
    const entryPath = path.join(dir, KNOWLEDGE_FILE);
    if (!fs.existsSync(entryPath)) {
      errors.push(`${file}: note.mdx not found`);
      continue;
    }

    let parsed: matter.GrayMatterFile<string>;
    try {
      parsed = matter(fs.readFileSync(entryPath, "utf8"));
    } catch (error) {
      errors.push(`${file}: failed to parse frontmatter (${String(error)})`);
      continue;
    }
    const body = `${parsed.content.trim()}\n`;
    const fmResult = parseFrontmatter(parsed.data, file);
    errors.push(...fmResult.errors);
    if (!fmResult.value) continue;
    const fm = fmResult.value;

    const citationResult = resolveCitations(fm.citations, catalog, file);
    errors.push(...citationResult.errors);
    warnings.push(...citationResult.warnings);
    if (citationResult.resolved.length === 0) continue;

    const headings = extractHeadings(body);
    const headingIds = new Set<string>();
    for (const heading of headings) {
      if (headingIds.has(heading.id)) {
        errors.push(`${file}: duplicate heading id "${heading.id}"`);
      }
      headingIds.add(heading.id);
    }
    if (!fm.updatedAt) {
      warnings.push(`${file}: updatedAt is missing`);
    }

    parsedEntries.set(slug, { file, frontmatter: fm, body, headings, citations: fm.citations });
    entriesInfo.set(slug, { headings: headingIds, body });
  }

  for (const [slug, info] of parsedEntries) {
    validateContent(slug, info.file, info.body, entriesInfo, errors);
  }

  return { errors, warnings };
}
