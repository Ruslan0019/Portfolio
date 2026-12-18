import type { Metadata } from "next";
import { FiCpu, FiShield, FiZap } from "react-icons/fi";
import ChatWindow from "@/components/Chat/ChatWindow";

export const metadata: Metadata = {
  title: "AI Chat",
  description:
    "Chat with the portfolio AI assistant: streaming answers, saved conversation history, and safe retries.",
};

const FEATURES = [
  { icon: FiZap, label: "Streaming answers" },
  { icon: FiCpu, label: "Conversation history" },
  { icon: FiShield, label: "Key stays on the server" },
] as const;

export default function ChatPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-ink px-5 pb-16 pt-10 md:px-8 md:pb-24 md:pt-16">
      <div
        aria-hidden="true"
        className="home-grid home-fade pointer-events-none absolute inset-0 opacity-50"
      />

      <div className="relative mx-auto w-full max-w-[1200px]">
        <header className="mb-8 grid gap-4 md:mb-12 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent/80">
              03 / AI Chat
            </p>
            <p className="mt-3 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted/60 md:block">
              Live on this site
            </p>
          </div>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl leading-tight text-text md:text-4xl xl:text-[42px]">
                AI Chat
              </h1>
              <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
                Ask the assistant about my work, stack, and experience. Answers
                stream in as they are generated, history is stored on the
                backend, and retries never create duplicates.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;

                return (
                  <li
                    key={feature.label}
                    className="flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted"
                  >
                    <Icon size={12} className="text-accent" aria-hidden />
                    {feature.label}
                  </li>
                );
              })}
            </ul>
          </div>
        </header>

        <div className="md:pl-[212px]">
          <ChatWindow />
        </div>
      </div>
    </div>
  );
}
