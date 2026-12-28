import "@/styles/note-content.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import { FiBookOpen, FiSearch, FiType } from "react-icons/fi";
import NoteLibrary from "@/components/Notes/NoteLibrary";
import { buildSearchIndex, listNotes } from "@/lib/notes";
import type { NoteMeta, NoteSearchEntry } from "@/types/notes";
import LibrarySkeleton from "@/components/Notes/NoteLibrarySkeleton";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Personal library of book and article notes — summarized ideas with citations to the original sources and client-side full-text search.",
};

const FEATURES = [
  { icon: FiBookOpen, label: "Notes from books & articles" },
  { icon: FiSearch, label: "Client-side full-text search" },
  { icon: FiType, label: "MDX notes, no backend" },
] as const;

function LibraryContent({
  index,
  notes,
}: {
  index: NoteSearchEntry[];
  notes: NoteMeta[];
}) {
  return <NoteLibrary index={index} notes={notes} />;
}

export default async function NotesPage() {
  const notes = listNotes();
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
              05 / Notes
            </p>
            <p className="mt-3 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60 md:block">
              Personal study library
            </p>
          </div>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl leading-tight text-text md:text-4xl xl:text-[42px]">
                Notes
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
            <LibraryContent index={index} notes={notes} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
