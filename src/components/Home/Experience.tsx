import Section from "./Section";
import { experiencePoints } from "@/data/home";

export default function Experience() {
  return (
    <Section
      id="experience"
      index="05"
      label="Experience"
      title="Full-stack foundation. AI focus."
      description="I work independently and take responsibility for the whole delivery cycle."
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="rounded-2xl border border-line bg-surface/60 p-6 md:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent/80">
            Independent Full-Stack Developer
          </p>
          <p className="mt-4 text-lg leading-relaxed text-text md:text-xl">
            I take web products from idea to launch on my own: requirements,
            UI, frontend, backend, database, deployment, and maintenance.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">
            My background is full-stack web development. My current focus is
            applying the same end-to-end ownership to AI features and agents.
          </p>
        </div>

        <ul className="flex flex-col justify-center gap-3 rounded-2xl border border-line bg-ink/40 p-6 md:p-8">
          {experiencePoints.map((point) => (
            <li
              key={point}
              className="flex gap-3 text-sm leading-relaxed text-muted"
            >
              <span
                aria-hidden="true"
                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/80"
              />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
