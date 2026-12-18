import Section from "./Section";
import { foundations } from "@/data/home";

export default function Foundations() {
  return (
    <Section
      id="foundations"
      index="06"
      label="Foundations"
      title="Foundations I work from"
      description="I use them as a working foundation for designing, evaluating, and shipping LLM-powered products."
    >
      <ul className="grid gap-3 md:grid-cols-2">
        {foundations.map((item) => (
          <li
            key={item.title}
            className="rounded-2xl border border-line bg-surface/50 p-5 md:p-6"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent/75">
              {item.kind}
            </p>
            <p className="mt-3 text-base leading-snug text-text md:text-lg">
              {item.title}
            </p>
            <p className="mt-1.5 text-sm text-muted">{item.detail}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
