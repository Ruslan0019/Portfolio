import type { Metadata } from "next";
import { FiCpu, FiShield, FiZap } from "react-icons/fi";
import ChatWindow from "@/components/Chat/ChatWindow";

export const metadata: Metadata = {
  title: "AI Chat | Afanasiev Ruslan",
  description:
    "Диалог с AI-ассистентом: потоковые ответы, сохранение истории и повтор запросов.",
};

const FEATURES = [
  { icon: FiZap, label: "Стриминг ответа" },
  { icon: FiCpu, label: "История беседы" },
  { icon: FiShield, label: "Ключ только на сервере" },
] as const;

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-darkGray px-4 pb-14 pt-8 md:px-6 md:pt-10 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <header className="mb-6 flex flex-col gap-5 md:mb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-1 text-xs uppercase tracking-[0.28em] text-emerald-300/70">
              Portfolio AI
            </p>
            <h1 className="text-3xl font-bold text-text md:text-45px">
              AI Chat
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-textIcon md:text-base">
              Задайте вопрос ассистенту. Ответ приходит по мере генерации,
              история хранится на бэкенде, а повтор запроса безопасен —
              дубли не появятся.
            </p>
          </div>

          <ul className="flex flex-wrap gap-2">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <li
                  key={feature.label}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-white/[0.03] px-3 py-1.5 text-[11px] text-textIcon/80"
                >
                  <Icon
                    size={12}
                    className="text-emerald-300/80"
                    aria-hidden
                  />
                  {feature.label}
                </li>
              );
            })}
          </ul>
        </header>

        <ChatWindow />
      </div>
    </div>
  );
}
