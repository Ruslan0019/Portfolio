import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import Section from "./Section";
import { featuredWork, gridWorks, type WorkCase } from "@/data/works";

function isExternal(href: string): boolean {
  return href.startsWith("http");
}

function WorkLinkItem({ href, label }: { href: string; label: string }) {
  const className =
    "inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-xs text-text transition-colors hover:border-accent/50 hover:bg-surfaceRaised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  if (isExternal(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {label}
        <FiArrowUpRight aria-hidden="true" size={13} />
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {label}
      <FiArrowUpRight aria-hidden="true" size={13} />
    </Link>
  );
}

function FeaturedWorkCard({ work }: { work: WorkCase }) {
  return (
    <article className="mb-4 overflow-hidden rounded-2xl border border-line bg-surface/70">
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="p-6 md:p-8 lg:p-10">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              {work.type}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted/70">
              Featured case
            </span>
          </div>

          <h3 className="font-display text-3xl leading-tight text-text md:text-4xl">
            {work.title}
          </h3>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {work.summary}
          </p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {work.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-line/80 bg-ink/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted"
              >
                {tech}
              </li>
            ))}
          </ul>

          {work.links?.length ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {work.links.map((link) => (
                <WorkLinkItem
                  key={link.href}
                  href={link.href}
                  label={link.label}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="border-t border-line/70 bg-ink/40 p-6 md:p-8 lg:border-l lg:border-t-0 lg:p-10">
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted/80">
            What is inside
          </p>
          <ul className="space-y-3">
            {work.highlights?.map((highlight) => (
              <li
                key={highlight}
                className="flex gap-3 text-sm leading-relaxed text-text/90"
              >
                <span
                  aria-hidden="true"
                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                />
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

function WorkGridCard({ work }: { work: WorkCase }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface/60 transition-colors hover:border-accent/35 hover:bg-surface">
      {work.image ? (
        <div className="relative aspect-[16/9] overflow-hidden border-b border-line/70 bg-ink">
          <Image
            src={work.image}
            alt={work.imageAlt ?? work.title}
            fill
            sizes="(min-width: 1024px) 480px, 100vw"
            className="object-cover object-top opacity-85 transition-transform duration-500 hover:scale-[1.03]"
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent/80">
          {work.type}
        </p>
        <h3 className="mt-2 font-sans text-xl not-italic text-text md:text-2xl">
          {work.title}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
          {work.summary}
        </p>

        <ul className="mt-5 flex flex-wrap gap-1.5">
          {work.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-md border border-line/80 bg-ink/40 px-2 py-1 font-mono text-[10px] text-muted"
            >
              {tech}
            </li>
          ))}
        </ul>

        {work.links?.length ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {work.links.map((link) => (
              <WorkLinkItem
                key={link.href}
                href={link.href}
                label={link.label}
              />
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default function SelectedWork() {
  return (
    <Section
      id="work"
      index="02"
      label="Selected work"
      title="Selected work"
      description="A live AI case and recent product work. New case studies will be added here as they ship."
    >
      {featuredWork ? <FeaturedWorkCard work={featuredWork} /> : null}

      {gridWorks.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {gridWorks.map((work) => (
            <WorkGridCard key={work.slug} work={work} />
          ))}
        </div>
      ) : null}
    </Section>
  );
}
