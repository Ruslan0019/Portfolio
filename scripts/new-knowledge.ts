/**
 * Create a new MDX knowledge entry scaffold in content/knowledge/<slug>/note.mdx.
 *
 * Usage:
 *   npm run knowledge:new -- <slug> [options]
 *
 * Options:
 *   --title "Title"            knowledge entry title (default: humanized slug)
 *   --lead "Summary"           hero lead (default: generated)
 *   --work <workId>            catalog work to cite (default: ai-engineering or the first work)
 *   --chapter <n>              chapter number for a book citation (default: 1)
 *   --chapter-title "Title"    chapter title for a book citation
 *   --tags "tag1, tag2"        tags
 *   --force                    overwrite an existing note.mdx
 *
 * The scaffold passes `npm run knowledge:check`; citations, tags, body and the
 * diagram are then edited by hand. Content is plain Markdown/MDX only — no HTML.
 */

import fs from "fs";
import path from "path";
import {
  getKnowledgeDir,
  getWorks,
  isValidKnowledgeSlug,
  KNOWLEDGE_FILE,
} from "../src/lib/knowledge";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function humanize(slug: string): string {
  const text = slug.replace(/-/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function parseArgs(argv: string[]): {
  slug: string | null;
  flags: Map<string, string | true>;
} {
  const flags = new Map<string, string | true>();
  const positional: string[] = [];
  const valued = new Set([
    "title",
    "lead",
    "work",
    "chapter",
    "chapter-title",
    "tags",
  ]);

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) {
      positional.push(arg);
      continue;
    }
    const name = arg.slice(2);
    if (name === "force") {
      flags.set(name, true);
    } else if (valued.has(name)) {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) {
        fail(`option --${name} requires a value`);
      }
      flags.set(name, value);
      i += 1;
    } else {
      fail(`unknown option --${name}`);
    }
  }

  if (positional.length !== 1) {
    fail("expected exactly one <slug> argument");
  }
  return { slug: positional[0], flags };
}

function main(): void {
  const { slug, flags } = parseArgs(process.argv.slice(2));
  if (!slug || !isValidKnowledgeSlug(slug)) {
    fail("slug must be kebab-case ASCII (lowercase letters, digits, hyphens)");
  }

  const works = getWorks();
  if (works.length === 0) {
    fail("no works found in content/catalog/works; add a work card first");
  }

  const workIdFlag = flags.get("work");
  const workId =
    typeof workIdFlag === "string"
      ? workIdFlag
      : works.some((work) => work.id === "ai-engineering")
        ? "ai-engineering"
        : works[0].id;
  const work = works.find((item) => item.id === workId);
  if (!work) {
    fail(
      `unknown work "${workId}"; available: ${works.map((item) => item.id).join(", ")}`
    );
  }

  const titleFlag = flags.get("title");
  const title = typeof titleFlag === "string" ? titleFlag.trim() : humanize(slug);
  if (!title) fail("--title must not be empty");

  const leadFlag = flags.get("lead");
  const lead =
    typeof leadFlag === "string"
      ? leadFlag.trim()
      : `Personal summary of ${work.title}.`;
  if (!lead) fail("--lead must not be empty");

  const tagsFlag = flags.get("tags");
  const tags =
    typeof tagsFlag === "string"
      ? tagsFlag
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

  const locatorLines: string[] = [];
  if (work.type === "book") {
    const chapterFlag = flags.get("chapter");
    const chapter = chapterFlag !== undefined ? Number(chapterFlag) : 1;
    if (!Number.isInteger(chapter) || chapter <= 0) {
      fail("--chapter must be a positive integer");
    }
    locatorLines.push("    locator:");
    locatorLines.push(`      chapter: ${chapter}`);
    const chapterTitleFlag = flags.get("chapter-title");
    if (typeof chapterTitleFlag === "string" && chapterTitleFlag.trim()) {
      locatorLines.push(
        `      chapterTitle: ${JSON.stringify(chapterTitleFlag.trim())}`
      );
    }
  }

  const lines: string[] = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `kicker: ${JSON.stringify(`Knowledge Base · ${work.title}`)}`,
    `lead: ${JSON.stringify(lead)}`,
  ];
  if (tags.length > 0) {
    lines.push("tags:");
    for (const tag of tags) lines.push(`  - ${JSON.stringify(tag)}`);
  }
  lines.push(`updatedAt: ${JSON.stringify(new Date().toISOString().slice(0, 10))}`);
  lines.push("citations:");
  lines.push(`  - workId: ${JSON.stringify(work.id)}`);
  lines.push(...locatorLines);
  lines.push("---");
  lines.push("");
  lines.push("<Kicker>Overview</Kicker>");
  lines.push("");
  lines.push("## Overview \\{#overview}");
  lines.push("");
  lines.push("Write the key ideas here.");
  lines.push("");
  lines.push("<Kicker>Key ideas</Kicker>");
  lines.push("");
  lines.push("## Key ideas \\{#key-ideas}");
  lines.push("");
  lines.push("- First idea");
  lines.push("- Second idea");
  lines.push("");

  const dir = getKnowledgeDir(slug);
  const filePath = path.join(dir, KNOWLEDGE_FILE);
  if (fs.existsSync(filePath) && !flags.get("force")) {
    fail(`${path.relative(process.cwd(), filePath)} already exists (use --force to overwrite)`);
  }

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, `${lines.join("\n")}`, "utf8");

  console.log(`Created ${path.relative(process.cwd(), filePath).replace(/\\/g, "/")}`);
  console.log("Next steps:");
  console.log("  1. Edit the frontmatter, body and sources.");
  console.log("  2. Optional diagram: public/knowledge/<slug>/diagram.svg (+ <Figure src=\"/knowledge/<slug>/diagram.svg\">).");
  console.log("  3. Run: npm run knowledge:check");
}

main();
