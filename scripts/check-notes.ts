/**
 * Validate the Notes content set: catalog JSON files, note.mdx frontmatter,
 * citations and the MDX content rules (no raw HTML, no expressions, etc.).
 *
 * Usage:
 *   npm run notes:check
 *
 * Exits with code 1 when there are errors. Warnings do not fail the check.
 */

import { listNoteSlugs, validateNotes } from "../src/lib/notes";

const result = validateNotes();

for (const warning of result.warnings) {
  console.warn(`warning: ${warning}`);
}
for (const error of result.errors) {
  console.error(`error: ${error}`);
}

if (result.errors.length > 0) {
  const notes = listNoteSlugs().length;
  console.error(
    `\nNotes check failed: ${result.errors.length} error(s), ${result.warnings.length} warning(s) across ${notes} note(s).`
  );
  process.exit(1);
}

console.log(
  `Notes check passed: ${listNoteSlugs().length} note(s), ${result.warnings.length} warning(s).`
);
