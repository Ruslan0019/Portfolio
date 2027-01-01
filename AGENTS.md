# AGENTS.md

## What this project is

Personal portfolio website of Ruslan Afanasiev (Full-stack developer), built with Next.js 16 (App Router)
and Tailwind CSS. The project doubles as a learning playground: external API integration,
forms (react-hook-form), a wishes list, and an AI chat.

Part of the `docker-compose-portfolio` workspace: this folder sits next to
`../backend-portfolio-nest.js/` and `../db/`. The workspace root has `AGENTS.md`
(overview, API map, cross-app rules), `docker-compose.yml` (PostgreSQL) and a root
`package.json`. From the root, `npm run dev` starts PostgreSQL + backend + this frontend
together; from this folder, `npm run dev` starts only the frontend (the backend and DB
must already be running).

## Stack

- Next.js 16 (App Router), React 18
- Tailwind CSS 3 + PostCSS + autoprefixer
- react-hook-form, react-hot-toast, react-icons
- Knowledge Base MDX: @mdx-js/mdx (`compile` + `run`), remark-gfm, gray-matter, unified/remark-parse,
  github-slugger; TS scripts run with tsx (devDependency)
- API access via plain fetch in src/lib/api.ts (apiGet/apiPost), no axios
- Language policy: ALL new code is written in TypeScript (.ts/.tsx). Do not create new .js/.jsx files.
  Legacy .jsx files still exist (not-found) and should be migrated to TS when touched.
- ESLint: next/core-web-vitals
- Path alias: @/_ -> ./src/_ (jsconfig.json and tsconfig.json)

## Commands

- npm run dev - dev server (http://localhost:3000)
- npm run build - production build (prebuild runs `knowledge:check` automatically)
- npm run start - run the production build
- npm run lint - ESLint (broken on Next 16, see Pitfalls)
- npm run knowledge:check - validate catalog JSON, note.mdx frontmatter/citations/MDX rules
- npm run knowledge:new -- <slug> - scaffold content/knowledge/<slug>/note.mdx (see
  content/knowledge/README.md; extra `--title/--work/--chapter/--chapter-title/--tags`
  flags may be passed via `npx tsx scripts/new-knowledge.ts ...` on npm 11+)
- From workspace root: `npm run dev` (all stack) or `npm run dev:frontend` (frontend only)

## Docker

- Dockerfile: node:22-alpine, WORKDIR /app, npm install, EXPOSE 3000, CMD ["npm", "run", "dev"]
- This is a dev container (no multi-stage build)
- PostgreSQL is a separate compose service in the workspace root (`../docker-compose.yml`,
  container `portfolio-postgres`, host port 5433); the frontend never talks to it directly.

## Structure

src/app/ - App Router routes
layout.js - root layout: Header + Footer, SEO metadata, OpenGraph, icons
page.tsx - redesigned home page (Hero, Focus, SelectedWork, Approach, Stack, Experience, Foundations, ConnectCta)
knowledge/ - Knowledge Base library (/knowledge) + reader (/knowledge/[slug]); server components + client search components
wishes/ - wishes page (full CRUD, filters, sorting, pagination)
chat/ - AI chat page
ai-analytics/ - public AI analytics page (summary metrics + request logs)
actions/ - Server Actions (wishes.ts)
not-found.js - 404
src/components/ - Header, Footer, Home/_, Chat, Wishes, AiAnalytics/_, Pagination,
UI/BackendUnavailable, WeatherWidget, Knowledge/_
(client: Open-Meteo for Kyiv, WeatherCard, lib/weather.ts)
src/components/Knowledge/- KnowledgeLibrary, KnowledgeCard, SourceCard, KnowledgeLibrarySkeleton (client components),
mdx/NoteMdxComponents.tsx (typed MDX building blocks for knowledge entries)
src/lib/ - api.ts (backend fetch client), weather.ts (Open-Meteo + Kyiv fallback),
wishes.ts, ai-chat.ts, ai-analytics.ts, error-message.ts,
knowledge.ts (knowledge library: catalog, load/validate/search, server-only),
knowledge-sources.ts (client-safe grouping of knowledge entries into book/publication sources),
note-remark.ts (remark plugins: heading ids + note layout, plain text),
note-mdx.ts (MDX compile + run for the reader)
src/types/ - api.ts (Paginated, Wish), ai.ts (chat + analytics),
knowledge.ts (KnowledgeMeta, KnowledgeEntry, Work, Publication, Citation,
KnowledgeSourceGroup, KnowledgeSearchEntry)
src/styles/ - globals.css (Tailwind + reset + autofill styles),
knowledge-content.css (dark-theme styles for .note-page / .np-_ MDX output)
src/fonts/ - custom .otf fonts: Avenir-Regular, MAZIUS-Italic, NeutralFace-Bold
content/catalog/ - publications.json (article sites) + works/<id>.json (book/article cards)
content/knowledge/<slug>/- note.mdx (YAML frontmatter + Markdown/MDX body; no HTML files)
public/knowledge/<slug>/- note illustrations (diagram.svg) referenced from note.mdx
public/assets/svg/ - technology icons
public/assets/img/ - project preview images
public/ - favicons, logo.png, robots.txt
scripts/ - check-knowledge.ts (content validator, npm run knowledge:check),
new-knowledge.ts (scaffolds a note.mdx, npm run knowledge:new)

## External backend and environment

- NestJS backend in `../backend-portfolio-nest.js`, global prefix /api. Local URL: http://localhost:3002/api
  (port 3002, Postgres 5433 on the host via Docker Compose). Backend knowledge: `../backend-portfolio-nest.js/AGENTS.md`;
  DB schema: `../db/AGENTS.md`.
  - GET /health -> { status: "ok" }
  - GET /wishes?page=1&limit=12&status=&q=&sort=&order= -> { items, total, page, limit }
  - GET /wishes/:id, POST /wishes, PATCH /wishes/:id, DELETE /wishes/:id
  - AI chat: GET /ai/models, GET /ai/ping, POST /ai/review, POST /ai/chat, GET /ai/chat/:conversationId,
    POST /ai/chat/stream (SSE; events meta, model, tool, delta, done, error)
  - AI analytics (public): GET /ai/analytics/summary?from&to&compare (compare=true|1 adds
    `previous` for the preceding equal-length period; summary includes TTFT avg/p95 and
    input/output/total tokens with `tokenReports`),
    GET /ai/analytics/logs?page&limit&kind&status&model&from&to -> { items, total, page, limit }
    (rows omit `conversationId`/`clientMessageId`; include `firstTokenMs`, `latencyMs`,
    `promptTokens`/`completionTokens`/`totalTokens` which may be null = unreported)
- Types mirroring backend payloads live in `src/types/api.ts` (Wish, Paginated) and
  `src/types/ai.ts` (chat, `AiRequestLog`, `AiAnalyticsSummary`, `AiLogsPage`). When the
  backend changes a DTO/entity, update these types, `src/lib/api.ts` / `src/lib/ai-chat.ts`
  and `src/app/actions/wishes.ts` together.
- API base URL comes ONLY from NEXT*PUBLIC_API_BASE_URL (see .env.local / .env.example).
  Never hardcode API URLs. NEXT_PUBLIC*\* is inlined at build time -> redeploy after changing it.
- Client-side AI chat uses NEXT_PUBLIC_API_URL (backend base without /api); see .env.example.
- AI chat (`src/lib/ai-chat.ts`, `src/components/Chat/*`): fetches `/ai/models` lazily,
  persists the selected model key in localStorage (`portfolio:ai-chat:model`), sends it
  with each message, and updates the active model label live from SSE `model` events
  (fallback notice when switched). Quota errors (`AI_QUOTA_EXHAUSTED` etc.) show the
  retry duration and disable retry/send until the cooldown expires. SSE `tool` events
  drive a live `activeTool` status in the header and the streaming assistant bubble
  ("Searching the web…", "Reading pages…", "Checking the weather…") and are reset on
  done/error/abort/stop/new chat. Assistant messages carry `sources` (`ChatSource[]`,
  persisted by the backend): answer URLs are rendered as safe external links and
  `sources` are shown as clickable chips under the bubble (with http/https filtering).
- AI analytics page (`/ai-analytics`, server component `force-dynamic`): fetches summary
  (with `compare=1` for periods other than `all`) and logs in parallel via `apiGet`; URL
  search params `period` (24h/7d/30d/all, mapped to `from`), `kind`, `status`, `model`,
  `page` (integer parsed; out-of-range page falls back to the last page). `AiAnalyticsFilters`
  is a client component (debounced model input, period tabs, selects) that updates params
  with `router.replace`; `AiSummary` renders metric cards with previous-period deltas (latency,
  TTFT avg/p95, Input/Output/Total tokens — `—` when unreported) + by-model/by-status bars;
  `AiLogsTable` renders the log table (TTFT, full latency, Input/Output/Total tokens, `—`
  for null); `AiAutoRefresh` (client) calls `router.refresh()` every 15 s, pauses when the
  tab is hidden, and has a manual toggle; the Suspense key excludes the recomputed `from`
  so refreshes do not flash the skeleton. Summary follows the period, while
  kind/status/model refine the logs table. Page is linked from Header and Footer nav
  ("Analytics" / "AI Analytics").
- Contact page and form were removed; contact links point to Telegram.
- .env is an existing legacy file (off limits); .env.local overrides it locally.

## Design system (Tailwind, tailwind.config.js)

- Colors: darkGray #242323, border #363636, get #2F3634, textIcon #D1D5DB, text #F5F5F0
- Breakpoints: md 744px, lg 1065px, xl 1440px
- Custom spacing: 100px, 292px, 302px, 327px, 372px, 488px, 520px, 540px, 550px,
  640px, 689px, 720px, 804px, 920px, 960px, 1110px
- Fonts are referenced by family name: font-MAZIUS-Italic, font-Avenir-Regular, etc.
- Site background: bg-darkGray, text: text-text

## Rules and conventions

- TypeScript only: every new file is .ts/.tsx with explicit types for public props, return values
  and API payloads. Never add new .js/.jsx files; convert legacy ones when editing them.
- App Router: components are server components by default; "use client" only when hooks or
  interactivity are needed (WishForm, Chat, Header).
- Data fetching: GET in Server Components via apiGet; mutations via Server Actions calling apiPost
  (src/app/actions/\*.ts). This avoids CORS entirely.
- Exception: WeatherWidget is a client component rendered in the Header. It always shows Kyiv weather
  via the public Open-Meteo API (no key, CORS enabled) and never requests browser geolocation.
- searchParams/params are Promises in Next 16: always await them.
- Images are imported from public/assets and rendered through next/image.
- Imports inside src use the @/... alias.
- UI copy and code comments are in English.
- next.config.mjs: remotePatterns allow any https host; cache headers for /assets and /api.
- Knowledge Base (`/knowledge`): MDX entries under `content/knowledge/<slug>/note.mdx` with YAML
  frontmatter (`title`, `kicker?`, `lead`, `tags?`, `updatedAt?`, `citations[]`).
  External works are bibliographic cards in `content/catalog/publications.json` and
  `content/catalog/works/<id>.json`, referenced by `workId`; full books/articles are
  never stored. No backend, DB or RAG coupling. Details: `content/knowledge/README.md`.
  - Body is plain Markdown (GFM) + typed React components (`Kicker`, `Sub`, `Callout`,
    `Figure`, `Grid`/`Card`, `Formulas`/`Formula`, `Nodes`/`Node`, `Plane`,
    `Algos`/`Algo`, `Tools`/`ToolCard`, `Stats`/`Stat`, `Steps`/`Step`,
    `Loop`/`LoopStep`/`LoopNote`, `Rules`, `Checklist`, `Decisions`, `Stack`,
    `List`, `Note` from `src/components/Knowledge/mdx/NoteMdxComponents.tsx`). No raw
    HTML, imports/exports or JS expressions; escape `{`/`}` as `&#123;`/`&#125;`
    and `<`/`>` as `&lt;`/`&gt;`. `knowledge:check` (`validateKnowledge` in `src/lib/knowledge.ts`)
    validates catalog JSON, frontmatter, citations, unique slugs/headings, assets in
    `public/knowledge|assets`, internal `/knowledge/<slug>#anchor` links and rejects legacy
    `content.html`/`meta.json`; `prebuild` runs it automatically.
  - Heading ids come from `remarkHeadingIds` (explicit `## Title \{#custom-id}` keeps
    old anchors); `remarkNoteLayout` wraps GFM tables in `.np-table-wrap` and groups
    each H2 + following nodes (with a preceding `Kicker`) into `<section class="np-panel" id="...">`.
  - Reader `/knowledge/[slug]` is SSG (`generateStaticParams`, `dynamicParams = false`) and
    compiles the body on the server with `compileNoteMdx` (`src/lib/note-mdx.ts`:
    `@mdx-js/mdx` `compile`+`run` with the bundler-imported `react/jsx-runtime`; do not
    switch back to next-mdx-remote's CJS runtime — it resolves a second React copy and
    breaks prerendering). Structure: hero → optional **Original article** block for
    article primary citations (`src/app/knowledge/[slug]/page.tsx` `OriginalArticleBlock`,
    styles `.np-original*` in `knowledge-content.css`) → sticky horizontal `nav.toc`
    (H2 only, single-row scroll strip) → `.np-knowledge-content` panels → auto `Sources`
    block from citations → `.np-footer` disclaimer. Styled by `src/styles/knowledge-content.css`
    (scoped under `.note-page`; `.np-*` classes; TOC top offset matches the site header).
    No sidebar TOC, progress bar or prev/next.
  - Library `/knowledge` (`KnowledgeLibrary` client) is a two-level shelf built from the primary
    citation only (`citations[0]`, `groupKnowledgeBySource` in `src/lib/knowledge-sources.ts`;
    secondary citations keep the entry in its primary source and show `+N sources`):
    - Shelf (no query): one `SourceCard` per book work (`book:<workId>`) and per article
      publication (`publication:<publicationId>`), grouped in "Books" / "Article sources"
      sections. Only sources with at least one entry are shown; tabs All/Books/Articles
      filter the shelf cards and count sources.
    - Source view: click a card (or a search-result source heading) → `/knowledge?source=book:ai-engineering`
      or `?source=publication:anthropic-engineering` (native `history.pushState` +
      `popstate`/`useSearchParams` keep reload, Back/Forward and direct links working;
      unknown keys show a "Source not found" state). Shows `← All sources`, source header
      (badge, count, authors/publisher/year or publication about + external link), then
      only this source's entries: books sorted by chapter, publications grouped by article
      work (`work.title`, date, `Read article` link) and `KnowledgeCard` with `showSource={false}`.
    - Search: shelf-wide search over metadata, citations and plain body text
      (`mdxToPlainText`) returns matched entries grouped under clickable source headings
      (opening the source keeps the query scoped to it); inside a source the same input
      filters only that source's entries. Clearing the query returns to the shelf.
  - Section anchors are `/knowledge/<slug>#<section-id>` (e.g. `/knowledge/rag-agents#retrieval`).

## Pitfalls and important nuances

- Never use Cyrillic characters in file, folder or variable names. The Card component folder and a
  Cubefreestyle variable previously used a Cyrillic "С" (fixed); Docker/Linux paths are byte-sensitive.
- Do not re-add a self-reference like "portfolio": "file:" to package.json dependencies (removed).
- App Router: any file using hooks (useMemo, useState, ...) needs "use client" at the top.
- next/link renders an <a>: do not pass alt to Link; put alt on the <Image> inside.
- Tooling note: npm run lint ("next lint") is broken on Next 16. ESLint 9 with eslint-config-next 16
  expects a flat config (eslint.config.js), while the project still has legacy .eslintrc.json.
- Do not add .js/.jsx files. New components, utilities and pages are TypeScript only.
- TS scripts import `@/` aliases, so run them through `tsx` (not
  `node --experimental-strip-types`). On npm 11, `npm run knowledge:new -- <slug> --flag val`
  may let npm swallow `--flag`; call `npx tsx scripts/new-knowledge.ts <slug> --flag val` for options.
- MDX is compiled with `@mdx-js/mdx` + bundler-imported `react/jsx-runtime`
  (`src/lib/note-mdx.ts`); `next-mdx-remote` was removed because its CommonJS
  `require('react/jsx-runtime')` pulled a second React and failed SSG prerender.

## What NOT to touch

- node_modules - do not index or inspect
- .next, playwright-report, test-results - build/test output, do not edit
- .env - off limits; do not read or print its contents
- Do not run `docker compose down -v` or delete the `portfolio_pgdata` volume; DB data is user data.
