import Section from "./Section";
import { principles } from "@/data/home";

export default function Approach() {
  return (
    <Section
      id="approach"
      index="03"
      label="Approach"
      title="How I approach AI systems"
      description="The habits I bring to LLM-powered products."
    >
      <ol className="border-t border-line/70">
        {principles.map((principle) => (
          <li
            key={principle.index}
            className="grid gap-3 border-b border-line/70 py-6 md:grid-cols-[72px_minmax(0,1fr)] md:gap-6 md:py-7"
          >
            <span className="font-mono text-xs text-accent/80">
              {principle.index}
            </span>
            <div>
              <h3 className="font-sans text-lg not-italic text-text md:text-xl">
                {principle.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
                {principle.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
