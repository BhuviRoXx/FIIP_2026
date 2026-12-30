import type { TicketPriority } from "./tickets";

const priorities: TicketPriority[] = ["Low", "Medium", "High"];

export function checkSuggestion(
  data: unknown,
): { priority: TicketPriority } | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }

  const priority = (data as { priority?: unknown }).priority;

  if (typeof priority !== "string") {
    return null;
  }

  const trimmed = priority.trim();

  if (!priorities.includes(trimmed as TicketPriority)) {
    return null;
  }

  return { priority: trimmed as TicketPriority };
}
