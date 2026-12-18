import Link from "next/link";
import { FiArrowDown, FiArrowUpRight } from "react-icons/fi";

interface FlowStep {
  index: string;
  title: string;
  detail: string;
}

const FLOW_STEPS: FlowStep[] = [
  {
    index: "01",
    title: "Client",
    detail: "Next.js UI · SSE reader · abort",
  },
  {
    index: "02",
    title: "API",
    detail: "NestJS + Fastify · validation",
  },
  {
    index: "03",
    title: "Chat service",
    detail: "Context · concurrency guard",
  },
  {
    index: "04",
    title: "Gemini",
    detail: "Streamed model response",
  },
];

const SERVICES: string[] = [
  "PostgreSQL · history",
  "SSE · streaming",
  "Rate limit · guard",
  "clientMessageId · idempotent",
];

function ArchitectureCard() {
  return (
    <div className="relative rounded-2xl border border-line bg-surface/80 p-4 shadow-2xl shadow-black/30 backdrop-blur md:p-5">
      <div className="mb-4 flex items-center justify-between border-b border-line/70 pb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
        <span>portfolio-ai / request-flow</span>
        <span className="flex items-center gap-1.5 text-accent">
          <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
          live
        </span>
      </div>

      <ol>
        {FLOW_STEPS.map((step, index) => (
          <li key={step.index}>
            <div className="flex items-start gap-3 rounded-xl border border-line/70 bg-ink/60 px-3.5 py-3">
              <span className="pt-0.5 font-mono text-[10px] text-accent">
                {step.index}
              </span>
              <div className="min-w-0">
                <p className="text-sm text-text">{step.title}</p>
                <p className="mt-0.5 truncate font-mono text-[10px] text-muted">
                  {step.detail}
                </p>
              </div>
            </div>
            {index < FLOW_STEPS.length - 1 ? (
              <div className="flex justify-center py-1.5" aria-hidden="true">
                <span className="h-4 w-px bg-line" />
              </div>
            ) : null}
          </li>
        ))}
      </ol>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {SERVICES.map((service) => (
          <span
            key={service}
            className="rounded-lg border border-line/70 bg-ink/40 px-2.5 py-2 font-mono text-[10px] leading-snug text-muted"
          >
            {service}
          </span>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        A working example runs on this site.{" "}
        <Link
          href="/chat"
          className="text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
        >
          Open the assistant
        </Link>
      </p>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="home-grid home-fade pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-24 h-[420px] w-[420px] rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1200px] px-5 pb-20 pt-14 md:px-8 md:pb-28 md:pt-20 xl:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
          <div>
            <p className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
              <span
                aria-hidden="true"
                className="live-dot inline-block h-2 w-2 rounded-full bg-accent"
              />
              AI Engineer · Full-Stack Developer
            </p>

            <h1 className="max-w-3xl font-display text-[42px] leading-[1.04] text-text md:text-6xl xl:text-[76px]">
              AI products,
              <br />
              built end to end.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg xl:text-xl">
              I&apos;m Ruslan Afanasiev. I design and build web products with
              LLM features and agents — from the interface and API to context,
              tools, evaluation, and deployment.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="#work"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-[#b6e7cb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                See selected work
                <FiArrowDown aria-hidden="true" size={15} />
              </Link>
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-sm text-text transition-colors hover:border-accent/50 hover:bg-surfaceRaised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Try the AI assistant
                <FiArrowUpRight aria-hidden="true" size={15} />
              </Link>
              <a
                href="https://t.me/const_YourName"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2 py-3 text-sm text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Get in touch
                <FiArrowUpRight aria-hidden="true" size={14} />
              </a>
            </div>

            <ul className="mt-9 flex flex-wrap gap-x-5 gap-y-2 border-t border-line/70 pt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-muted md:text-[11px]">
              <li>Independent full-stack delivery</li>
              <li>AI applications &amp; agents</li>
              <li>Vercel AI SDK &amp; Mastra</li>
            </ul>
          </div>

          <ArchitectureCard />
        </div>
      </div>
    </section>
  );
}
