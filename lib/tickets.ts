export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "Low" | "Medium" | "High";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to: number | null;
  created_at: string;
};

export type User = {
  id: number;
  name: string;
};

export type Reply = {
  id: number;
  ticket_id: number;
  body: string;
  created_at: string;
};
