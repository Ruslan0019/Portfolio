import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  index: string;
  label: string;
  title: string;
  description?: string;
  children: ReactNode;
}

export default function Section({
  id,
  index,
  label,
  title,
  description,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className="scroll-mt-24 border-t border-line/70 py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <div className="mb-10 grid gap-4 md:mb-14 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent/80">
            {index} / {label}
          </p>
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-tight text-text md:text-4xl xl:text-[42px]">
              {title}
            </h2>
            {description ? (
              <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        <div className="md:pl-[212px]">{children}</div>
      </div>
    </section>
  );
}
