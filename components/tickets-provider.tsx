"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  tickets as initialTickets,
  type Ticket,
  type TicketPriority,
} from "@/lib/tickets";

type NewTicket = {
  title: string;
  description: string;
  priority: TicketPriority;
};

type TicketsContextValue = {
  tickets: Ticket[];
  addTicket: (ticket: NewTicket) => void;
};

const TicketsContext = createContext<TicketsContextValue | null>(null);

export function TicketsProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);

  function addTicket(ticket: NewTicket) {
    setTickets((current) => {
      const nextId =
        current.length > 0
          ? Math.max(...current.map((item) => item.id)) + 1
          : 101;
      return [
        ...current,
        {
          id: nextId,
          title: ticket.title,
          description: ticket.description,
          priority: ticket.priority,
          status: "Open",
        },
      ];
    });
  }

  return (
    <TicketsContext.Provider value={{ tickets, addTicket }}>
      {children}
    </TicketsContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketsContext);
  if (!context) {
    throw new Error("useTickets must be used inside TicketsProvider");
  }
  return context;
}
