# Notes content

Personal library of book cheatsheets / study notes for the `/notes` section of
the portfolio. Content is added and edited manually in this folder (no backend,
no database, no CMS).

## Structure

```
content/notes/<slug>/
  meta.json      # book / section metadata (title, tags, toc, reading time, etc.)
  content.html   # cheatsheet sections + note footer div (inline SVGs kept)
```

Each note is a directory named by its URL slug (e.g. `prompt-engineering`,
`rag-agents`). The slug becomes the URL `/notes/<slug>` and section anchors
`/notes/<slug>#<section-id>`.

## Files

- **`meta.json`** — see `src/types/notes.ts` (`NoteMeta`). Fields:
  - `slug`, `title`, `kicker`, `lead` — hero metadata (eyebrow, h1, lead).
  - `book`, `author`, `chapter`, `chapterTitle` — book grouping.
  - `tags` — searchable tags + hero chips (`.hero-meta span`).
  - `sections` — `{ id, kicker, title }` per section (search + id mapping).
  - `toc` — `{ id, label }` links for the sticky horizontal `nav.toc`, with the
    short labels from the source cheatsheet (falls back to `sections` if absent).
  - `readingTime` — minutes (computed by the import script).
  - `updatedAt` — ISO date.
- **`content.html`** — cheatsheet body exactly as in the source: one
  `<section id="...">` per section (inline styles, inline `<figure class="diagram">`
  SVG diagrams and `<figcaption>` kept) plus the note footer converted to
  `<div class="footer">`. No `<style>` / hero / TOC (hero and TOC are rendered
  by the reader page from `meta.json`). Class names from the original cheatsheet
  are kept (`.panel`, `.node`, `.table.cmp`, `.callout`, `.formula`, `.checklist`, …)
  and styled by `src/styles/note-content.css` under the `.note-page` scope in the
  site's dark theme.

## Adding a new cheatsheet

1. Put the rich HTML cheatsheet somewhere on your machine.
2. Run the import script from the frontend folder:

   ```
   npm run notes:import -- <path-to-html> <slug>
   ```

   Example:

   ```
   npm run notes:import -- "C:/Downloads/my-cheatsheet.html" my-topic
   ```

   The script writes `content/notes/<slug>/meta.json` and
   `content/notes/<slug>/content.html` (sections + `<div class="footer">`).
3. Commit the new folder and push. The page appears automatically on `/notes`
   and `/notes/<slug>` after the next build/deploy.

## Rules

- TypeScript-only for new code; no new `.js/.jsx`.
- No Cyrillic in file/folder names.
- Do not add SEO/sitemap — these pages are for personal use.
- After structural changes (new routes, new content fields), update
  `frontend-portfolio-next.js/AGENTS.md` and the workspace root `AGENTS.md`.
- Verify with `npm run build` before pushing.
