/**
 * Shared Markdown/MDX helpers for the Knowledge Base library.
 *
 * Heading ids come from either an explicit `{#custom-id}` suffix on the
 * heading (used to keep old anchors stable) or a GitHub-style slug of the
 * heading text. The same logic is used by the remark plugin (for rendering)
 * and by the plain-Markdown extraction (for TOC/search).
 */

import GithubSlugger from "github-slugger";
import { visit, SKIP } from "unist-util-visit";
import { toString } from "mdast-util-to-string";
import type { Root, Heading } from "mdast";
import type { KnowledgeEntryHeading } from "@/types/knowledge";

// In MDX `{#id}` is parsed as a JS expression, so entries write it escaped:
// `## Title \{#custom-id\}`. The MDX parser turns `\{` into a literal `{`, and
// the raw Markdown helpers below accept both the escaped and plain forms.
const EXPLICIT_ID_RE = /\s*\\?\{#([A-Za-z0-9][\w-]*)\\?\}\s*$/;
const EXPLICIT_ID_STRIP_RE = /\s*\\?\{#[A-Za-z0-9][\w-]*\\?\}\s*$/;
const HEADING_RE = /^(#{2,3})\s+(.+?)\s*#*\s*$/;

/** Split `Title {#custom-id}` into its label and explicit id (if any). */
export function splitHeadingId(raw: string): {
  label: string;
  id: string | null;
} {
  const match = EXPLICIT_ID_RE.exec(raw);
  if (!match) return { label: raw.trim(), id: null };
  return {
    label: raw.slice(0, match.index).trim(),
    id: match[1],
  };
}

type TextLike = { type: string; value?: string; children?: TextLike[] };

/** Remove a trailing `{#id}` from the last text node of a heading. */
function stripHeadingIdSuffix(node: Heading): void {
  let lastText: TextLike | null = null;

  const walk = (nodes: TextLike[]): void => {
    for (const child of nodes) {
      if (child.type === "text") lastText = child;
      if (child.children) walk(child.children);
    }
  };

  walk(node.children as unknown as TextLike[]);
  if (lastText) {
    const target = lastText as { value?: string };
    if (typeof target.value === "string") {
      target.value = target.value.replace(EXPLICIT_ID_STRIP_RE, "").trimEnd();
    }
  }
}

/** Split `Title {#custom-id}` into its label and explicit id (if any). */

/**
 * Remark plugin: assigns stable `id` attributes to Markdown headings.
 * Respects explicit `{#id}` suffixes and deduplicates auto slugs.
 */
export function remarkHeadingIds() {
  return (tree: Root): void => {
    const slugger = new GithubSlugger();

    visit(tree, "heading", (node: Heading) => {
      const raw = toString(node);
      const match = EXPLICIT_ID_RE.exec(raw);
      let id: string;

      if (match) {
        id = match[1];
        stripHeadingIdSuffix(node);
      } else {
        id = slugger.slug(raw.trim());
      }

      const data = (node.data ?? {}) as {
        hProperties?: Record<string, unknown>;
      };
      const properties = data.hProperties ?? {};
      properties.id = id;
      node.data = data as Heading["data"];
      (node.data as { hProperties?: Record<string, unknown> }).hProperties =
        properties;
    });
  };
}

type AstNode = {
  type: string;
  depth?: number;
  data?: { hProperties?: Record<string, unknown> };
  children?: AstNode[];
  [key: string]: unknown;
};

/**
 * Remark plugin: lay out the rendered note.
 * - wraps each GFM table in a scrollable wrapper (`div.np-table-wrap`);
 * - groups every H2 and the following nodes into `<section class="np-panel" id="...">`.
 */
export function remarkNoteLayout() {
  return (tree: Root): void => {
    // Wrap tables (including tables nested inside MDX components).
    visit(tree, "table", (node, index, parent) => {
      if (!parent || typeof index !== "number") return undefined;
      const wrapper: AstNode = {
        type: "mdxJsxFlowElement",
        name: "div",
        attributes: [
          { type: "mdxJsxAttribute", name: "className", value: "np-table-wrap" },
        ],
        children: [node as unknown as AstNode],
      };
      (parent.children as unknown as AstNode[])[index] = wrapper;
      return [SKIP, index + 1];
    });

    const children = tree.children as unknown as AstNode[];
    const output: AstNode[] = [];
    let current: AstNode[] | null = null;
    let currentId: string | null = null;

    const flush = (): void => {
      if (!current) return;
      const attributes: AstNode[] = [
        { type: "mdxJsxAttribute", name: "className", value: "np-panel" },
      ];
      if (currentId) {
        attributes.push({
          type: "mdxJsxAttribute",
          name: "id",
          value: currentId,
        });
      }
      output.push({
        type: "mdxJsxFlowElement",
        name: "section",
        attributes,
        children: current,
      });
      current = null;
      currentId = null;
    };

    for (const node of children) {
      if (node.type === "heading" && node.depth === 2) {
        // A <Kicker> placed right before the heading belongs to the section
        // header, so pull it out of the previous section while that section is
        // still open (or from the top-level output before the first H2).
        let kicker: AstNode | null = null;
        if (current && current.length > 0) {
          const last = current[current.length - 1];
          if (
            last.type === "mdxJsxFlowElement" &&
            last.name === "Kicker"
          ) {
            kicker = current.pop() ?? null;
          }
        }
        flush();
        const props = (node.data?.hProperties ?? {}) as Record<string, unknown>;
        const id = typeof props.id === "string" ? props.id : null;
        // The anchor id lives on the section wrapper, not on the heading.
        delete props.id;
        if (!kicker) {
          const previous = output[output.length - 1];
          if (
            previous &&
            previous.type === "mdxJsxFlowElement" &&
            previous.name === "Kicker"
          ) {
            kicker = output.pop() as AstNode;
          }
        }
        current = kicker ? [kicker, node] : [node];
        currentId = id;
        continue;
      }
      if (current) current.push(node);
      else output.push(node);
    }
    flush();

    tree.children = output as unknown as Root["children"];
  };
}

/** Remove fenced code blocks and inline code spans (for validation scans). */
export function stripCode(markdown: string): string {
  const withoutFences: string[] = [];
  let fence: string | null = null;

  for (const line of markdown.split(/\r?\n/)) {
    const trimmed = line.trimStart();
    const fenceMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!fence) {
        fence = marker;
        continue;
      }
      if (fence === marker) {
        fence = null;
        continue;
      }
    }
    if (!fence) withoutFences.push(line);
  }

  return withoutFences.join("\n").replace(/`+[^`]*`+/g, " ");
}

/**
 * Extract H2/H3 headings from an MDX body (excluding fenced code) using the
 * same id rules as the rendering remark plugin.
 */
export function extractHeadings(body: string): KnowledgeEntryHeading[] {
  const slugger = new GithubSlugger();
  const headings: KnowledgeEntryHeading[] = [];
  let fence: string | null = null;

  for (const line of body.split(/\r?\n/)) {
    const trimmed = line.trimStart();
    const fenceMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!fence) {
        fence = marker;
        continue;
      }
      if (fence === marker) {
        fence = null;
        continue;
      }
    }
    if (fence) continue;

    const match = HEADING_RE.exec(line);
    if (!match) continue;

    const level = match[1].length === 2 ? 2 : 3;
    const { label, id } = splitHeadingId(match[2]);
    if (!label) continue;
    const finalId = id ?? slugger.slug(label);
    headings.push({ id: finalId, label, level });
  }

  return headings;
}

/** Rough reading time (minutes) from the visible Markdown content. */
export function estimateReadingTime(body: string): number {
  const withoutFences = body.replace(/```[\s\S]*?```/g, " ");
  const withoutJsxTags = withoutFences.replace(/<[^>]+>/g, " ");
  const plain = withoutJsxTags
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|~-]/g, " ")
    .replace(/&[a-z]+;/gi, " ");
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

/** Plain text of an MDX body for the client-side library search. */
export function mdxToPlainText(body: string): string {
  let text = body;
  // JSX component tags (opening, closing, self-closing), attributes may span lines.
  text = text.replace(/<\/?[A-Za-z][^>]*>/g, " ");
  // Fenced code: drop fence markers, keep the code content searchable.
  text = text.replace(/^```.*$/gm, " ");
  // Markdown images and links.
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  // Explicit heading anchors (`\{#id\}` in MDX source).
  text = text.replace(/\s*\\?\{#[A-Za-z0-9][\w-]*\}\s*$/gm, " ");
  // Common HTML entities used by the content format.
  text = text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#123;/g, "{")
    .replace(/&#125;/g, "}");
  // Remaining Markdown punctuation is noise for search.
  text = text.replace(/[#>*_`|~]/g, " ");
  return text.replace(/\s+/g, " ").trim();
}
