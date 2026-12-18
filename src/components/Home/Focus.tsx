import type { IconType } from "react-icons";
import { FiCheckCircle, FiCloud, FiCode, FiCpu } from "react-icons/fi";
import Section from "./Section";
import { focusItems } from "@/data/home";

const ICONS: IconType[] = [FiCpu, FiCheckCircle, FiCode, FiCloud];

export default function Focus() {
  return (
    <Section
      id="focus"
      index="01"
      label="Focus"
      title="What I focus on"
      description="Where I do most of my work."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {focusItems.map((item, index) => {
          const Icon = ICONS[index % ICONS.length];

          return (
            <article
              key={item.index}
              className="group flex h-full flex-col rounded-2xl border border-line bg-surface/60 p-6 transition-colors hover:border-accent/40 hover:bg-surface md:p-7"
            >
              <div className="mb-7 flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-ink/50 text-accent">
                  <Icon aria-hidden="true" size={18} />
                </span>
                <span className="font-mono text-[10px] tracking-[0.2em] text-muted/70">
                  {item.index}
                </span>
              </div>

              <h3 className="font-sans text-xl not-italic text-text md:text-[22px]">
                {item.title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted md:text-[15px]">
                {item.description}
              </p>

              <ul className="mt-6 flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-md border border-line/80 bg-ink/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
