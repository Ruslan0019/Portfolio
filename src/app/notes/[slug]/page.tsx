import "@/styles/note-content.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { parseNoteBody, readNote } from "@/lib/notes";

export const dynamic = "force-dynamic";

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

export default async function NoteReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const note = readNote(slug);
  if (!note) notFound();

  const { meta, contentHtml } = note;
  const blocks = parseNoteBody(contentHtml);
  const toc =
    meta.toc && meta.toc.length > 0
      ? meta.toc
      : meta.sections.map(({ id, title }) => ({ id, label: title }));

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
      </header>

      <nav className="toc" aria-label="Содержание">
        {toc.map((item) => (
          <a key={item.id} href={`#${item.id}`}>
            {item.label}
          </a>
        ))}
      </nav>

      {blocks.map((block, index) => {
        const key = block.id ?? `${block.tag}-${index}`;

        if (block.tag === "section") {
          return (
            <section
              key={key}
              id={block.id ?? undefined}
              className={block.className ?? undefined}
              dangerouslySetInnerHTML={{ __html: block.html }}
            />
          );
        }

        return (
          <div
            key={key}
            className={block.className ?? undefined}
            dangerouslySetInnerHTML={{ __html: block.html }}
          />
        );
      })}
    </div>
  );
}
