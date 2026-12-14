import type { ChatStatus } from "../model/chatTypes";

export interface ChatStatusView {
  label: string;
  dotClass: string;
  /** Индикатор должен пульсировать (идёт запрос или загрузка истории). */
  busy: boolean;
}

/** Подпись и цвет точки статуса — одна точка правды для страницы и виджета. */
export function getChatStatusView({
  hydrating,
  status,
  errorRetryable,
}: {
  hydrating: boolean;
  status: ChatStatus;
  errorRetryable: boolean;
}): ChatStatusView {
  if (hydrating) {
    return {
      label: "Загружаю историю…",
      dotClass: "bg-textIcon/60 animate-pulse",
      busy: true,
    };
  }

  switch (status) {
    case "sending":
      return {
        label: "Отправляю сообщение…",
        dotClass: "bg-amber-300 animate-pulse",
        busy: true,
      };
    case "streaming":
      return {
        label: "Печатает…",
        dotClass: "bg-amber-300 animate-pulse",
        busy: true,
      };
    case "error":
      return {
        label: errorRetryable ? "Ошибка — можно повторить" : "Ошибка",
        dotClass: "bg-red-400",
        busy: false,
      };
    default:
      return {
        label: "Онлайн",
        dotClass: "bg-emerald-400",
        busy: false,
      };
  }
}
