# Knowledge Base content

Personal library of study knowledge entries (books and articles) for the `/knowledge` section
of the portfolio. Content is MDX with frontmatter, stored as files (no backend,
no database, no CMS). Full books and articles are never copied into the repo:
a knowledge entry is a personal summary plus citations to the original source.

## Structure

```
content/
  catalog/
    publications.json          # article sites / blogs (Lilian Weng, Anthropic, ...)
    works/<work-id>.json       # bibliographic cards for books and articles
  knowledge/
    <slug>/
      note.mdx                 # frontmatter + Markdown/MDX body (the only entry file)

public/
  knowledge/<slug>/diagram.svg # optional illustrations referenced from note.mdx
```

Each knowledge entry is a directory named by its URL slug (kebab-case ASCII, e.g.
`prompt-engineering`, `rag-agents`). The slug becomes `/knowledge/<slug>`;
H2 sections become anchors `/knowledge/<slug>#<section-id>`. Knowledge entries are statically
pre-rendered (`generateStaticParams` + `dynamicParams = false`).

## Catalog

External sources are stored once in `content/catalog/` and referenced by id
from knowledge entries, so several entries can cite the same work.

- **`publications.json`** — array of
  `{ id, name, url, author?, about? }`. `id` is kebab-case; `url` must be
  `http(s)://`. Used as the grouping label for articles.
- **`works/<id>.json`** — one bibliographic card per work. `id` must match the
  file name:
  - `type: "book"`: `title`, `authors[]`, optional `subtitle`, `year`,
    `publisher`, `isbn`, `url`.
  - `type: "article"`: `title`, `authors[]`, `url` (required, http(s)),
    `publicationId` (required, must exist in `publications.json`), optional
    `subtitle`, `publishedAt` (`YYYY-MM-DD`).

Only bibliographic metadata lives in the catalog — never the text of the work.

## note.mdx

YAML frontmatter (no other keys are allowed — TOC, sections and reading time
are derived from the body). This file represents one knowledge entry:

```yaml
---
title: "RAG и агенты: архитектура, узлы, варианты"
kicker: "Раздел 6 · RAG и агенты · сжатый конспект"
lead: "Одно-два предложения для hero-блока."
tags:
  - "RAG"
  - "Agents"
updatedAt: "2026-12-22"
citations:
  - workId: "ai-engineering"
    locator:
      chapter: 6
      chapterTitle: "RAG and Agents"
      # section: "..."
      # pages: "123-145"
    # quote: "Короткая цитата до 280 символов для сверки (не полный текст)."
    # readAt: "2026-12-20"
    # note: "Комментарий к источнику."
---
```

- `title`, `lead`, `citations` (non-empty) are required; `kicker`, `tags`,
  `updatedAt` are optional (missing `updatedAt` is a warning).
- `citations[0]` is the primary source: it labels the card in the library and
  the "primary source" badge in the reader. Book citations should include a
  `chapter` or `pages` locator (otherwise the check warns that it is hard to
  verify). Articles are linked via the work `url`.
- A knowledge entry may cite several works; every `workId` must exist in the catalog.

### Body rules

The body is plain Markdown (GFM tables, lists, task lists, code fences) plus
the typed MDX components below. **No raw HTML, no `import`/`export`, no JS
expressions** — `npm run knowledge:check` fails the build if it finds them.

- Escape `<` and `>` in prose as `&lt;` / `&gt;`, and `{` / `}` as `&#123;` /
  `&#125;` (outside inline code and code fences, where they are literal).
- Markdown special characters (`*`, `_`, `[`, `]`, `` ` ``, `\`) in prose are
  escaped with a backslash where they should stay literal.
- Headings: `##` sections and `###` subsections. Section anchors are generated
  automatically (GitHub-style slugs); override one with an explicit suffix:

  ```mdx
  ## Retrieval и rerank \{#retrieval}
  ```

  Only `##` headings appear in the sticky TOC and on `/knowledge` cards. Heading
  ids must be unique within a note.
- Tables are rendered inside a scrollable `.np-table-wrap`; keep the header row.
- `Figure` `src` and Markdown image paths must start with `/knowledge/` or
  `/assets/` and point to a file that exists in `public/` (for example
  `public/knowledge/<slug>/diagram.svg`).
- Internal links `[..](/knowledge/<slug>#<anchor>)` are validated: the target entry
  and anchor must exist.
- Keep the body in ukrainian, short and structured; do not paste full text from
  the source.

### MDX components

Import is not needed — all components are provided by the reader
(`src/components/Knowledge/mdx/NoteMdxComponents.tsx`). Tones (`offline`,
`online`, `cross`, `train`, `serve`, `decide`, `orange`, `violet`, `blue`,
`rose`, `build`, `verify`, `cap`, `write`, …) map to CSS accents. Every
component accepts children unless noted.

| Component | Attributes | Purpose |
| --- | --- | --- |
| `Kicker` | `tone?` | small uppercase label directly above an H2 (moved into the section panel) |
| `Sub` | — | secondary lead paragraph under an H2 |
| `Callout` | `tone?` | highlighted rule / warning box |
| `Figure` | `src`, `alt?` | illustration (`/knowledge/<slug>/diagram.svg`); `<figcaption>` comes from children |
| `Grid` | `cols?: 2 \| 3` | card grid; children are `Card`s |
| `Card` | `title?`, `tone?` | card with optional title |
| `Formulas` / `Formula` | `Formula`: `label?` | grid of formula cards; body = fenced `text` code or paragraphs |
| `Nodes` / `Node` | `id?`, `num?`, `title`, `badge?`, `tone?` | numbered node cards for architecture / process maps |
| `Plane` | `tone?`, `sub?` | plane heading inside `Nodes` (e.g. `offline`, `online`, `train`, `serve`, `cross`) |
| `Algos` / `Algo` | `Algo`: `name` | algorithm cards (`name` + paragraph(s)) |
| `Tools` / `ToolCard` | `ToolCard`: `title`, `tone?` | tool cards (first paragraph muted, list of options, last paragraph as a note) |
| `Stats` / `Stat` | `Stat`: `value` | big-number metric cards |
| `Steps` / `Step` | `Step`: `num?`, `title`, `tone?` | horizontal process flow cards |
| `Loop` / `LoopStep` / `LoopNote` | `LoopStep`: `num?`, `title`, `tone?` | agent loop with automatic arrows; `LoopNote` = pill footnotes |
| `Rules` | — | ordered `<ol>` rendered as numbered rule cards (two columns) |
| `Checklist` | — | checklist cards (two columns; style bullets as `- ` items) |
| `Decisions` | — | two-column "when to use" decision cards (list items) |
| `Stack` | — | vertical flex column of cards |
| `List` | `tone?` | bullet list with tone-coloured dots (markdown list inside) |
| `Note` | — | muted footnote/terminology note |

## Adding a knowledge entry

1. Add the work card to `content/catalog/works/<id>.json` (and a publication
   to `publications.json` for an article) if it is not there yet.
2. Scaffold the entry from the frontend folder:

   ```bash
   npm run knowledge:new -- <slug>
   ```

   This creates `content/knowledge/<slug>/note.mdx` with a valid frontmatter and
   placeholder sections. To pass options on npm 11+ (which may treat `--flag`
   as its own config), call the script directly:

   ```bash
   npx tsx scripts/new-knowledge.ts <slug> --title "My entry" --work ai-engineering \
     --chapter 7 --chapter-title "Finetuning" --tags "Fine-tuning, LoRA"
   ```

   Without `--work`, the script cites `ai-engineering` (or the first work).
   Existing files are not overwritten unless `--force` is given.
3. Optional illustration: put the SVG in `public/knowledge/<slug>/diagram.svg`.
4. Edit the frontmatter, body and sources following the rules above.
5. Run:

   ```bash
   npm run knowledge:check
   npm run build
   ```

   `knowledge:check` also runs automatically via `prebuild`.

The entry appears on `/knowledge` and `/knowledge/<slug>` after the next build/deploy.

## How it is grouped in the library

`/knowledge` shows a shelf of source cards built from each entry's primary
citation (`citations[0]`):

- a **book** (`type: "book"`) produces one book card per work id, and its
  entries are listed in chapter order (`?source=book:<workId>`);
- an **article** (`type: "article"`) is grouped under its publication from
  `publications.json` (`?source=publication:<publicationId>`); inside the
  source, entries are grouped by article work with a link to the original;
- sources with no entries are hidden until the first entry cites them;
- an entry citing several works stays only under its primary source (the rest
  show as `+N sources` on the card);
- search on the shelf lists matching entries under clickable source headings;
  inside a source it filters only that source's entries.

## Original article link at the top of the page

For every article entry — when the primary citation (`citations[0]`) is an
article (`type: "article"` with a `url` in the catalog) — the reader
automatically renders an **"Original article"** block at the very top of the
page, right after the hero and before the TOC. It shows the article title,
source, date and a "Read original article ↗" link that opens the original in a
new tab.

You do **not** add this link in the MDX body yourself. It is derived from
`citations[0]` → `content/catalog/works/<workId>.json` → `url`, so make sure:

- the primary citation (`citations[0]`) is the article you are summarising;
- the work card has `type: "article"` and a valid http(s) `url`;
- the article's `publicationId` exists in `publications.json`.

Books keep their source link in the Sources section at the bottom (chapter /
pages locator instead of a direct URL).

## Rules

- TypeScript-only for new code; no new `.js/.jsx`.
- No Cyrillic in file/folder names.
- No HTML files (`content.html`) or `meta.json` in knowledge entry folders; the check
  rejects them.
- No RAG/database coupling: entries are independent static sources.
- No full book/article texts in the repo; keep only personal summaries,
  short quotes (≤ 280 chars) and bibliographic metadata/links.
- Do not add SEO/sitemap — these pages are for personal use.
- After structural changes (new routes, fields, components), update
  `frontend-portfolio-next.js/AGENTS.md` and the workspace root `AGENTS.md`.
- Verify with `npm run knowledge:check` and `npm run build` before pushing.
