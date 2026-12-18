# agent.md

## What this project is
Personal portfolio website of Ruslan Afanasiev (Full-stack developer), built with Next.js 16 (App Router)
and Tailwind CSS. The project doubles as a learning playground: external API integration,
forms (react-hook-form), a wishes list, and an AI chat.

## Stack
- Next.js 16 (App Router), React 18
- Tailwind CSS 3 + PostCSS + autoprefixer
- react-hook-form, react-hot-toast, react-icons
- API access via plain fetch in src/lib/api.ts (apiGet/apiPost), no axios
- Language policy: ALL new code is written in TypeScript (.ts/.tsx). Do not create new .js/.jsx files.
  Legacy .js/.jsx files still exist (pages, Footer, sections, ContactForm,
  projects list) and should be migrated to TS when they are touched.
- ESLint: next/core-web-vitals
- Path alias: @/* -> ./src/* (jsconfig.json and tsconfig.json)

## Commands
- npm run dev    - dev server (http://localhost:3000)
- npm run build  - production build
- npm run start  - run the production build
- npm run lint   - ESLint

## Docker
- Dockerfile: node:22-alpine, WORKDIR /app, npm install, EXPOSE 3000, CMD ["npm", "run", "dev"]
- This is a dev container (no multi-stage build)

## Structure
src/app/            - App Router routes
  layout.js         - root layout: Header + Footer, SEO metadata, OpenGraph, icons
  page.js           - home page: Card, About, Interests, Projects, Skills
  contact/          - contact page (ContactForm)
  wishes/           - wishes page
  chat/             - AI chat page
  actions/          - Server Actions (wishes.ts)
  not-found.js      - 404
src/components/     - Header, Footer, Card, About, Interests, Projects (+ projectList.js),
                      Skills, ContactForm, Pagination, UI/BackendUnavailable,
                      WeatherWidget (client: Open-Meteo for Kyiv, WeatherCard, lib/weather.ts),
                      Chat, Wishes
src/lib/            - api.ts (backend fetch client), weather.ts (Open-Meteo + Kyiv fallback),
                      wishes.ts, ai-chat.ts, error-message.ts
src/types/          - api.ts (Paginated, Wish), ai.ts
src/styles/         - globals.css (Tailwind + reset + autofill styles)
src/fonts/          - custom .otf fonts: Avenir-Regular, MAZIUS-Italic, NeutralFace-Bold
public/assets/svg/  - technology icons
public/assets/img/  - project preview images
public/             - favicons, logo.png, robots.txt

## External backend and environment
- NestJS backend, global prefix /api. Local URL: http://localhost:3002/api (port 3002, Postgres 5432)
  - GET /health -> { status: "ok" }
  - GET /wishes?page=1&limit=12&status=&q=&sort=&order= -> { items, total, page, limit }
  - POST /wishes, PATCH /wishes/:id, DELETE /wishes/:id
- API base URL comes ONLY from NEXT_PUBLIC_API_BASE_URL (see .env.local / .env.example).
  Never hardcode API URLs. NEXT_PUBLIC_* is inlined at build time -> redeploy after changing it.
- Client-side AI chat uses NEXT_PUBLIC_API_URL (backend base without /api); see .env.example.
- Contact form: the old Railway /send endpoint is gone; sending is temporarily disabled in the UI.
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
  interactivity are needed (ContactForm, WishForm, Chat, Header).
- Data fetching: GET in Server Components via apiGet; mutations via Server Actions calling apiPost
  (src/app/actions/*.ts). This avoids CORS entirely.
- Exception: WeatherWidget is a client component rendered in the Header. It always shows Kyiv weather
  via the public Open-Meteo API (no key, CORS enabled) and never requests browser geolocation.
- searchParams/params are Promises in Next 16: always await them.
- Images are imported from public/assets and rendered through next/image.
- Imports inside src use the @/... alias.
- UI copy is in English; some code comments are in Russian.
- next.config.mjs: remotePatterns allow any https host; cache headers for /assets and /api.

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
- .next - build output, do not edit
- .env - off limits; do not read or print its contents
