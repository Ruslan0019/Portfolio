/**
 * Server-side MDX compiler for note bodies.
 *
 * We compile MDX to a function body with `@mdx-js/mdx` and execute it with the
 * JSX runtime imported through the bundler (`react/jsx-runtime`). This keeps a
 * single React instance between the rendered note elements and the App Router
 * renderer (important for React Server Components; next-mdx-remote v6 loads
 * its runtime through a raw CommonJS `require`, which can resolve a second
 * React copy and fail prerendering).
 */

import { compile, run, type RunOptions } from "@mdx-js/mdx";
import type { ComponentType } from "react";
import * as jsxRuntime from "react/jsx-runtime";
import * as jsxDevRuntime from "react/jsx-dev-runtime";
import type { MDXComponents } from "mdx/types";
import remarkGfm from "remark-gfm";
import { remarkHeadingIds, remarkNoteLayout } from "@/lib/note-remark";

export type NoteMdxContent = ComponentType<{ components?: MDXComponents }>;

export async function compileNoteMdx(source: string): Promise<NoteMdxContent> {
  const development = process.env.NODE_ENV !== "production";

  const compiled = await compile(source, {
    outputFormat: "function-body",
    development,
    remarkPlugins: [remarkGfm, remarkHeadingIds, remarkNoteLayout],
  });

  const runtime: RunOptions = development
    ? {
        Fragment: jsxDevRuntime.Fragment,
        jsxDEV: jsxDevRuntime.jsxDEV,
      }
    : {
        Fragment: jsxRuntime.Fragment,
        jsx: jsxRuntime.jsx,
        jsxs: jsxRuntime.jsxs,
      };

  const module = await run(compiled, runtime);
  return module.default as NoteMdxContent;
}
