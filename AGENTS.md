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
- API access via plain fetch in src/lib/api.ts (apiGet/apiPost), no axios
- Language policy: ALL new code is written in TypeScript (.ts/.tsx). Do not create new .js/.jsx files.
  Legacy .jsx files still exist (not-found) and should be migrated to TS when touched.
- ESLint: next/core-web-vitals
- Path alias: @/* -> ./src/* (jsconfig.json and tsconfig.json)

## Commands
- npm run dev    - dev server (http://localhost:3000)
- npm run build  - production build
- npm run start  - run the production build
- npm run lint   - ESLint (broken on Next 16, see Pitfalls)
- npm run notes:import -- <path-to-html> <slug>  - import a rich HTML cheatsheet
  into content/notes/<slug>/ (see content/notes/README.md)
- From workspace root: `npm run dev` (all stack) or `npm run dev:frontend` (frontend only)

## Docker
- Dockerfile: node:22-alpine, WORKDIR /app, npm install, EXPOSE 3000, CMD ["npm", "run", "dev"]
- This is a dev container (no multi-stage build)
- PostgreSQL is a separate compose service in the workspace root (`../docker-compose.yml`,
  container `portfolio-postgres`, host port 5433); the frontend never talks to it directly.

## Structure
src/app/            - App Router routes
  layout.js         - root layout: Header + Footer, SEO metadata, OpenGraph, icons
  page.tsx          - redesigned home page (Hero, Focus, SelectedWork, Approach, Stack, Experience, Foundations, ConnectCta)
  notes/            - Notes library (/notes) + reader (/notes/[slug]); server components
                      + client search components
  wishes/           - wishes page (full CRUD, filters, sorting, pagination)
  chat/             - AI chat page
  ai-analytics/     - public AI analytics page (summary metrics + request logs)
  actions/          - Server Actions (wishes.ts)
  not-found.js      - 404
src/components/     - Header, Footer, Home/*, Chat, Wishes, AiAnalytics/*, Pagination,
                      UI/BackendUnavailable, WeatherWidget, Notes/*
                      (client: Open-Meteo for Kyiv, WeatherCard, lib/weather.ts)
src/components/Notes/- NoteLibrary, NoteCard, NoteLibrarySkeleton (client components;
                       NoteToc/NoteProgress/ReaderSkeleton are legacy and no longer
                       rendered by the reader)
src/lib/            - api.ts (backend fetch client), weather.ts (Open-Meteo + Kyiv fallback),
                      wishes.ts, ai-chat.ts, ai-analytics.ts, error-message.ts,
                      notes.ts (notes library: read/list/search/prev-next)
src/types/          - api.ts (Paginated, Wish), ai.ts (chat + analytics),
                      notes.ts (Note, NoteMeta, SearchIndexEntry, SearchResult)
src/styles/         - globals.css (Tailwind + reset + autofill styles),
                      note-content.css (dark-theme adapter for cheatsheet HTML)
src/fonts/          - custom .otf fonts: Avenir-Regular, MAZIUS-Italic, NeutralFace-Bold
content/notes/<slug>/- note content: meta.json (+ toc labels) + content.html
                       (sections + note footer div, inline SVG diagrams kept)
public/notes/<slug>/- legacy extracted SVG diagrams from the previous import
public/assets/svg/  - technology icons
public/assets/img/  - project preview images
public/             - favicons, logo.png, robots.txt
scripts/            - import-note.ts (imports a rich HTML cheatsheet into
                      content/notes/<slug>/)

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
- API base URL comes ONLY from NEXT_PUBLIC_API_BASE_URL (see .env.local / .env.example).
  Never hardcode API URLs. NEXT_PUBLIC_* is inlined at build time -> redeploy after changing it.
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
  (src/app/actions/*.ts). This avoids CORS entirely.
- Exception: WeatherWidget is a client component rendered in the Header. It always shows Kyiv weather
  via the public Open-Meteo API (no key, CORS enabled) and never requests browser geolocation.
- searchParams/params are Promises in Next 16: always await them.
- Images are imported from public/assets and rendered through next/image.
- Imports inside src use the @/... alias.
- UI copy and code comments are in English.
- next.config.mjs: remotePatterns allow any https host; cache headers for /assets and /api.
- Notes (`/notes`): content is static files under `content/notes/<slug>/` (meta.json +
  content.html) with inline SVG diagrams kept inside content.html. No backend or DB.
  Add notes via `npm run notes:import -- <html> <slug>`; read via `src/lib/notes.ts`
  (server-only). Navigate via Header/Footer ("Notes").
  - `/notes` — library with client-side search and grouping by book/chapter.
  - `/notes/[slug]` — reader mirroring the source cheatsheet structure exactly:
    `header.hero` (kicker, title, lead, tag chips) → sticky horizontal `nav.toc`
    (labels from `meta.toc`) → `section` panels from content.html (including inline
    SVG `figure.diagram` + `figcaption`) → `div.footer` at the end. Styled by
    `src/styles/note-content.css` (scoped under `.note-page`) in the site's dark
    theme (Avenir-Regular / MAZIUS-Italic / mono, ink/surface/line/accent palette).
    No sidebar TOC, progress bar, intro text or prev/next.
  - Section anchors use the `id` on each `<section>` in content.html
    (e.g. `/notes/rag-agents#retrieval`).

## Pitfalls and important nuances
- Never use Cyrillic characters in file, folder or variable names. The Card component folder and a
  Cubefreestyle variable previously used a Cyrillic "С" (fixed); Docker/Linux paths are byte-sensitive.
- Do not re-add a self-reference like "portfolio": "file:" to package.json dependencies (removed).
- App Router: any file using hooks (useMemo, useState, ...) needs "use client" at the top.
- next/link renders an <a>: do not pass alt to Link; put alt on the <Image> inside.
- Tooling note: npm run lint ("next lint") is broken on Next 16. ESLint 9 with eslint-config-next 16
  expects a flat config (eslint.config.js), while the project still has legacy .eslintrc.json.
- Do not add .js/.jsx files. New components, utilities and pages are TypeScript only.

## What NOT to touch
- node_modules - do not index or inspect
- .next, playwright-report, test-results - build/test output, do not edit
- .env - off limits; do not read or print its contents
- Do not run `docker compose down -v` or delete the `portfolio_pgdata` volume; DB data is user data.
