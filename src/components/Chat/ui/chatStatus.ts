import type { ChatStatus } from "../model/chatTypes";

export interface ChatStatusView {
  label: string;
  dotClass: string;
}

/** Status label and dot color — one source of truth for page and widget. */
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
      label: "Loading history…",
      dotClass: "bg-muted/60 animate-pulse",
    };
  }

  switch (status) {
    case "sending":
      return {
        label: "Sending message…",
        dotClass: "bg-amber-300 animate-pulse",
      };
    case "streaming":
      return {
        label: "Generating…",
        dotClass: "bg-amber-300 animate-pulse",
      };
    case "error":
      return {
        label: errorRetryable ? "Error — retry available" : "Error",
        dotClass: "bg-red-400",
      };
    default:
      return {
        label: "Online",
        dotClass: "bg-accent",
      };
  }
}
