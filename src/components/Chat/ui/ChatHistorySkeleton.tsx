"use client";

export default function ChatHistorySkeleton() {
  return (
    <div className="flex flex-col gap-5 py-2" aria-hidden>
      <div className="h-16 w-3/5 animate-pulse rounded-2xl bg-white/5" />
      <div className="ml-auto h-12 w-2/5 animate-pulse rounded-2xl bg-white/5" />
      <div className="h-24 w-4/5 animate-pulse rounded-2xl bg-white/5" />
      <span className="sr-only">Загружаю историю беседы…</span>
    </div>
  );
}
