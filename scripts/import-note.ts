/**
 * Import a rich HTML cheatsheet into the Notes content structure.
 *
 * Usage:
 *   node --experimental-strip-types scripts/import-note.ts <path-to-html> <slug>
 *
 * Reads an HTML cheatsheet (hero + nav.toc + sections with inline SVG
 * diagrams + note footer) and writes:
 *   content/notes/<slug>/meta.json    - book/section metadata + TOC links
 *   content/notes/<slug>/content.html - section HTML + note footer
 *
 * The cheatsheet structure is preserved as-is: inline SVG diagrams,
 * figcaptions and inline styles stay in place. Only the hero + TOC are
 * stored as metadata and rendered by the Next.js reader page, and the
 * source <footer class="footer"> is emitted as <div class="footer">.
 *
 * Output files are static content consumed by src/lib/notes.ts at build
 * time.
 */

import fs from "fs";
import path from "path";
import { parse } from "node-html-parser";

const CONTENT_ROOT = path.resolve("content/notes");

type SectionMeta = {
  id: string;
  kicker: string;
  title: string;
};

type TocItem = {
  id: string;
  label: string;
};

type NoteMeta = {
  slug: string;
  title: string;
  kicker: string;
  lead: string;
  book: string;
  author: string;
  chapter: number;
  chapterTitle: string;
  tags: string[];
  sections: SectionMeta[];
  toc: TocItem[];
  readingTime: number;
  updatedAt: string;
};

function estimateReadingTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return minutes;
}

function main(): void {
  const htmlPath = process.argv[2];
  const slug = process.argv[3];
  if (!htmlPath || !slug) {
    console.error('Usage: node --experimental-strip-types scripts/import-note.ts <path-to-html> <slug>');
    process.exit(1);
  }

  const raw = fs.readFileSync(htmlPath, "utf8");
  const root = parse(raw);
  const body = root.querySelector("body");
  if (!body) {
    console.error("No <body> found in source HTML.");
    process.exit(1);
  }

  // ---- Hero ----
  const hero = body.querySelector("header.hero");
  const eyebrow = hero?.querySelector(".eyebrow")?.innerText.trim() || "";
  const title = hero?.querySelector("h1")?.innerText.trim() || slug;
  const lead = hero?.querySelector(".lead")?.innerText.trim() || "";
  const heroMeta = hero
    ?.querySelectorAll(".hero-meta span")
    .map((s) => s.innerText.trim())
    .filter(Boolean);

  // ---- TOC ----
  const toc: TocItem[] = body
    .querySelectorAll("nav.toc a")
    .map((a) => {
      const href = a.getAttribute("href") || "";
      const id = href.startsWith("#") ? href.slice(1) : href;
      return { id, label: a.innerText.trim() };
    })
    .filter((item) => item.id.length > 0);

  // ---- Output dir ----
  const noteContentDir = path.join(CONTENT_ROOT, slug);
  fs.mkdirSync(noteContentDir, { recursive: true });

  // ---- Sections ----
  const sections = body.querySelectorAll("section");
  const sectionMetas: SectionMeta[] = [];
  const contentParts: string[] = [];
  let totalText = "";

  sections.forEach((sec, index) => {
    const id = sec.getAttribute("id") || `section-${index}`;
    const head = sec.querySelector(".sec-head");
    const kicker = head?.querySelector(".kicker")?.innerText.trim() || "";
    const h2 = head?.querySelector("h2")?.innerText.trim() || "";
    const secSub = head?.querySelector(".sec-sub")?.innerText.trim() || "";

    sectionMetas.push({ id, kicker, title: h2 });

    // Keep the full <section> markup (inline SVG, figcaption, inline styles)
    // so that anchors (/notes/<slug>#<id>) and the original structure work.
    contentParts.push(sec.toString().trim());

    totalText += "\n" + [kicker, h2, secSub, sec.innerText].join(" ");
  });

  // ---- Note footer (rendered as a plain <div class="footer">) ----
  const footer =
    body.querySelector("footer.footer") ?? body.querySelector("div.footer");
  if (footer) {
    contentParts.push(`<div class="footer">${footer.innerHTML.trim()}</div>`);
  }

  const contentHtml = contentParts.join("\n") + "\n";

  // ---- Meta ----
  const bookMatch = (heroMeta.includes("RAG") ? { book: "AI Engineering", author: "Chip Huyen", chapter: 6, chapterTitle: "RAG и агенты" } : { book: "AI Engineering", author: "Chip Huyen", chapter: 5, chapterTitle: "Prompt Engineering" });

  const meta: NoteMeta = {
    slug,
    title,
    kicker: eyebrow,
    lead,
    book: bookMatch.book,
    author: bookMatch.author,
    chapter: bookMatch.chapter,
    chapterTitle: bookMatch.chapterTitle,
    tags: heroMeta,
    sections: sectionMetas,
    toc,
    readingTime: estimateReadingTime(totalText),
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  fs.writeFileSync(
    path.join(noteContentDir, "meta.json"),
    JSON.stringify(meta, null, 2) + "\n",
    "utf8"
  );
  fs.writeFileSync(path.join(noteContentDir, "content.html"), contentHtml, "utf8");

  console.log(`Imported "${title}" -> ${noteContentDir}`);
  console.log(`  sections: ${sectionMetas.length} (${sectionMetas.map((s) => s.id).join(", ")})`);
  console.log(`  toc: ${toc.length} links`);
  console.log(`  reading time: ${meta.readingTime} min`);
  console.log(`  tags: ${meta.tags.join(", ")}`);
}

main();
