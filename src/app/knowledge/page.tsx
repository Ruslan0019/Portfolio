import "@/styles/knowledge-content.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import { FiBookOpen, FiSearch, FiType } from "react-icons/fi";
import KnowledgeLibrary from "@/components/Knowledge/KnowledgeLibrary";
import { buildSearchIndex, listKnowledge } from "@/lib/knowledge";
import type { KnowledgeMeta, KnowledgeSearchEntry } from "@/types/knowledge";
import LibrarySkeleton from "@/components/Knowledge/KnowledgeLibrarySkeleton";

export const metadata: Metadata = {
  title: "Knowledge Base",
  description:
    "Personal library of book and article knowledge — summarized ideas with citations to the original sources and client-side full-text search.",
};

const FEATURES = [
  { icon: FiBookOpen, label: "Knowledge from books & articles" },
  { icon: FiSearch, label: "Client-side full-text search" },
  { icon: FiType, label: "MDX knowledge entries, no backend" },
] as const;

function LibraryContent({
  index,
  entries,
}: {
  index: KnowledgeSearchEntry[];
  entries: KnowledgeMeta[];
}) {
  return <KnowledgeLibrary index={index} entries={entries} />;
}

export default async function KnowledgeBasePage() {
  const entries = listKnowledge();
  const index = buildSearchIndex();

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink px-5 pb-16 pt-10 md:px-8 md:pb-24 md:pt-16">
      <div
        aria-hidden="true"
        className="home-grid home-fade pointer-events-none absolute inset-0 opacity-50"
      />

      <div className="relative mx-auto w-full max-w-[1200px]">
        <header className="mb-8 grid gap-4 md:mb-12 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent/80">
              05 / Knowledge Base
            </p>
            <p className="mt-3 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60 md:block">
              Personal study library
            </p>
          </div>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl leading-tight text-text md:text-4xl xl:text-[42px]">
                Knowledge Base
              </h1>
              <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
                Personal knowledge base designed to keep critical context in one
                place — summaries of books and articles with original-source
                citations and instant search
              </p>
            </div>

            <ul className="flex flex-wrap gap-2">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <li
                    key={feature.label}
                    className="flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted"
                  >
                    <Icon size={12} className="text-accent" aria-hidden />
                    {feature.label}
                  </li>
                );
              })}
            </ul>
          </div>
        </header>

        <div className="md:pl-[212px]">
          <Suspense fallback={<LibrarySkeleton />}>
            <LibraryContent index={index} entries={entries} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
