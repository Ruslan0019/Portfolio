import "@/styles/note-content.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { compileNoteMdx } from "@/lib/note-mdx";
import { listNoteSlugs, readNote } from "@/lib/notes";
import { noteMdxComponents } from "@/components/Notes/mdx/NoteMdxComponents";
import type { ResolvedCitation } from "@/types/notes";

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return listNoteSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = readNote(slug);
  if (!note) {
    return { title: "Note not found", robots: { index: false } };
  }
  return {
    title: note.meta.title,
    description: note.meta.lead,
    alternates: { canonical: `/notes/${slug}` },
  };
}

function locatorLine(citation: ResolvedCitation): string | null {
  const locator = citation.locator;
  if (!locator) return null;
  const parts: string[] = [];
  if (locator.chapter !== undefined) {
    parts.push(
      locator.chapterTitle
        ? `Chapter ${locator.chapter} · ${locator.chapterTitle}`
        : `Chapter ${locator.chapter}`
    );
  } else if (locator.chapterTitle) {
    parts.push(locator.chapterTitle);
  }
  if (locator.section) parts.push(locator.section);
  if (locator.pages) parts.push(`pp. ${locator.pages}`);
  return parts.length > 0 ? parts.join(" · ") : null;
}

function ReferenceCard({
  citation,
  index,
}: {
  citation: ResolvedCitation;
  index: number;
}) {
  const { work, publication } = citation;
  const isBook = work.type === "book";
  const locator = locatorLine(citation);

  const metaParts: string[] = [];
  if (isBook) {
    if (work.authors.length > 0) metaParts.push(work.authors.join(", "));
    if (work.publisher) metaParts.push(work.publisher);
    if (work.year) metaParts.push(String(work.year));
  } else {
    if (publication) metaParts.push(publication.name);
    else if (work.authors.length > 0) metaParts.push(work.authors.join(", "));
    if (work.publishedAt) metaParts.push(work.publishedAt);
  }

  return (
    <article className="np-ref">
      <div className="np-ref-kind">
        {isBook ? "Book" : "Article"}
        {index === 0 ? " · primary source" : ""}
      </div>
      <h3 className="np-ref-title">{work.title}</h3>
      {work.subtitle ? <p className="np-ref-subtitle">{work.subtitle}</p> : null}
      {metaParts.length > 0 ? (
        <p className="np-ref-meta">{metaParts.join(" · ")}</p>
      ) : null}
      {!isBook && work.authors.length > 0 && publication ? (
        <p className="np-ref-meta">By {work.authors.join(", ")}</p>
      ) : null}
      {locator ? <p className="np-ref-locator">{locator}</p> : null}
      {citation.note ? <p className="np-ref-note">{citation.note}</p> : null}
      {citation.quote ? (
        <blockquote className="np-ref-quote">«{citation.quote}»</blockquote>
      ) : null}
      {!isBook && work.url ? (
        <a
          className="np-ref-link"
          href={work.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read original article ↗
        </a>
      ) : null}
    </article>
  );
}

export default async function NoteReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const note = readNote(slug);
  if (!note) notFound();

  const { meta, body } = note;
  const Content = await compileNoteMdx(body);

  return (
    <div className="note-page page">
      <header className="hero">
        <div className="eyebrow">{meta.kicker}</div>
        <h1>{meta.title}</h1>
        <p className="lead">{meta.lead}</p>
        <div className="hero-meta">
          {meta.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <p className="np-hero-info">
          {meta.readingTime} min read
          {meta.updatedAt ? ` · updated ${meta.updatedAt}` : ""}
        </p>
      </header>

      <nav className="toc" aria-label="Contents">
        {meta.toc.map((item) => (
          <a key={item.id} href={`#${item.id}`}>
            {item.label}
          </a>
        ))}
      </nav>

      <article className="np-note-content">
        <Content components={noteMdxComponents} />
      </article>

      <section className="np-references" aria-labelledby="note-sources">
        <h2 id="note-sources">Sources</h2>
        <div className="np-ref-list">
          {meta.citations.map((citation, index) => (
            <ReferenceCard
              key={`${citation.workId}-${index}`}
              citation={citation}
              index={index}
            />
          ))}
        </div>
      </section>

      <footer className="np-footer">
        Personal study summary, not a replacement for the original source. The
        full text of the book/article is not stored — use the chapter, pages
        and link above to verify ideas and read the complete material.
      </footer>
    </div>
  );
}
