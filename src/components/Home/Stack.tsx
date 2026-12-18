import Section from "./Section";
import { skillGroups } from "@/data/home";

export default function Stack() {
  return (
    <Section
      id="stack"
      index="04"
      label="Stack"
      title="Stack & tools"
      description="The tools I use to design, build, and ship products."
    >
      <div className="border-t border-line/70">
        {skillGroups.map((group) => (
          <div
            key={group.label}
            className="grid gap-3 border-b border-line/70 py-5 md:grid-cols-[180px_minmax(0,1fr)] md:gap-6 md:py-6"
          >
            <p
              className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                group.secondary ? "text-muted/60" : "text-accent/80"
              }`}
            >
              {group.label}
            </p>
            <ul className="flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <li
                  key={skill}
                  className={`rounded-full border px-3 py-1.5 font-mono text-[11px] ${
                    group.secondary
                      ? "border-line/60 bg-transparent text-muted/70"
                      : "border-line bg-surface/60 text-text/90"
                  }`}
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
