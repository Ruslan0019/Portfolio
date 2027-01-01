/**
 * Validate the Knowledge Base content set: catalog JSON files, note.mdx frontmatter,
 * citations and the MDX content rules (no raw HTML, no expressions, etc.).
 *
 * Usage:
 *   npm run knowledge:check
 *
 * Exits with code 1 when there are errors. Warnings do not fail the check.
 */

import { listKnowledgeSlugs, validateKnowledge } from "../src/lib/knowledge";

const result = validateKnowledge();

for (const warning of result.warnings) {
  console.warn(`warning: ${warning}`);
}
for (const error of result.errors) {
  console.error(`error: ${error}`);
}

if (result.errors.length > 0) {
  const entries = listKnowledgeSlugs().length;
  console.error(
    `\nKnowledge check failed: ${result.errors.length} error(s), ${result.warnings.length} warning(s) across ${entries} entry(ies).`
  );
  process.exit(1);
}

console.log(
  `Knowledge check passed: ${listKnowledgeSlugs().length} entry(ies), ${result.warnings.length} warning(s).`
);
