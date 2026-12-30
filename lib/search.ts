import type { Ticket } from "./tickets";

export function searchTickets(tickets: Ticket[], query: string): Ticket[] {
  const search = query.trim().toLowerCase();

  if (search === "") {
    return tickets;
  }

  return tickets.filter((ticket) =>
    ticket.title.toLowerCase().includes(search),
  );
}
