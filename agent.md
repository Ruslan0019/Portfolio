# agent.md

## What this project is
Personal portfolio website of Ruslan Afanasiev (Full-stack developer), built with Next.js 16 (App Router)
and Tailwind CSS. The project doubles as a learning playground: TypeScript pages, external API integration,
forms (react-hook-form), and a contact form.

## Stack
- Next.js 16 (App Router), React 18
- Tailwind CSS 3 + PostCSS + autoprefixer
- react-hook-form, react-hot-toast, react-icons, normalize.css
- API access via plain fetch in src/lib/api.ts (apiGet/apiPost), no axios
- Language policy: ALL new code is written in TypeScript (.ts/.tsx). Do not create new .js/.jsx files.
  Legacy .js/.jsx files still exist (pages, Header, Footer, sections, DropdownMenu, ContactForm,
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
  users/            - server page: apiGet('/users?page&limit') (paginated) + UserForm + UserCard
  comments/         - server page: apiGet('/comments') + <WeatherWidget /> (Open-Meteo)
  actions/          - Server Actions (create-user.ts)
  typescript/       - learning page: new Map(), data.json
  typescript/test/  - test page
  not-found.js      - 404
src/components/     - Header, Footer, Card, About, Interests, Projects (+ projectList.js),
                      Skills, DropdownMenu, ContactForm, UserForm, UserCard,
                      WeatherWidget (client: geolocation + Open-Meteo, WeatherCard, lib/weather.ts)
src/lib/            - api.ts (backend fetch client), weather.ts (Open-Meteo + Kyiv fallback),
                      generate-json.js, data.json
src/types/          - api.ts (User, Paginated, Project, Skill, Comment)
src/styles/         - globals.css (Tailwind + reset + autofill styles)
src/fonts/          - custom .otf fonts: Avenir-Regular, MAZIUS-Italic, NeutralFace-Bold
public/assets/svg/  - technology icons
public/assets/img/  - project preview images
public/             - favicons, logo.png, robots.txt

## External backend and environment
- NestJS backend, global prefix /api. Local URL: http://localhost:3002/api (port 3002, Postgres 5432)
  - GET /health -> { status: "ok" }
  - GET /users?page=1&limit=20 -> { items, total, page, limit } (limit max 100)
  - POST /users -> requires name, username, email; optional phone, website, address, company.
    Extra fields are rejected (400) due to ValidationPipe whitelist + forbidNonWhitelisted.
  - GET /projects, POST /projects { title (<=120), description }
  - GET /skills, POST /skills { name (<=80) }
  - GET /comments -> proxied external API
- API base URL comes ONLY from NEXT_PUBLIC_API_BASE_URL (see .env.local / .env.example).
  Never hardcode API URLs. NEXT_PUBLIC_* is inlined at build time -> redeploy after changing it.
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
  interactivity are needed (ContactForm, UserForm, DropdownMenu).
- Data fetching: GET in Server Components via apiGet; mutations via Server Actions calling apiPost
  (src/app/actions/*.ts). This avoids CORS entirely.
- Exception: WeatherWidget is a client component because browser geolocation is required. It calls
  the public Open-Meteo API directly (no key, CORS enabled) and falls back to Kyiv on denial/timeout.
- searchParams/params are Promises in Next 16: always await them.
- Images are imported from public/assets and rendered through next/image.
- Imports inside src use the @/... alias.
- UI copy is in English; some code comments are in Russian.
- next.config.mjs: remotePatterns allow any https host; cache headers for /assets and /api;
  redirects /blog and /test -> /.

## Pitfalls and important nuances
- Never use Cyrillic characters in file, folder or variable names. The Card component folder and a
  Cubefreestyle variable previously used a Cyrillic "С" (fixed); Docker/Linux paths are byte-sensitive.
- Do not re-add a self-reference like "portfolio": "file:" to package.json dependencies (removed).
- App Router: any file using hooks (useMemo, useState, ...) needs "use client" at the top.
- next/link renders an <a>: do not pass alt to Link; put alt on the <Image> inside.
- Tooling note: npm run lint ("next lint") is broken on Next 16. ESLint 9 with eslint-config-next 16
  expects a flat config (eslint.config.js), while the project still has legacy .eslintrc.json.
- GET /users no longer returns an array: it returns { items, total, page, limit }. Always read .items.
- User fields phone/website/address/company are nullable: use optional chaining in the UI.
- Do not add .js/.jsx files. New components, utilities and pages are TypeScript only.

## What NOT to touch
- node_modules - do not index or inspect
- .next - build output, do not edit
- .env - off limits; do not read or print its contents
