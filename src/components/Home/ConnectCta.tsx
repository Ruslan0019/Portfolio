import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";

export default function ConnectCta() {
  return (
    <section className="border-t border-line/70 py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface/70 p-7 md:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
          />
          <div className="relative max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent/80">
              Contact
            </p>
            <h2 className="mt-4 font-display text-3xl leading-tight text-text md:text-5xl">
              Have an AI feature to ship or a product to build from scratch?
            </h2>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="https://t.me/const_YourName"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-[#b6e7cb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Get in touch
                <FiArrowUpRight aria-hidden="true" size={15} />
              </a>
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-ink/40 px-5 py-3 text-sm text-text transition-colors hover:border-accent/50 hover:bg-surfaceRaised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Ask my AI assistant
                <FiArrowUpRight aria-hidden="true" size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
