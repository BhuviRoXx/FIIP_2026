export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "Low" | "Medium" | "High";

export type Ticket = {
  id: number;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  description: string;
};

export const tickets: Ticket[] = [
  {
    id: 101,
    title: "WiFi not working in Library",
    status: "Open",
    priority: "High",
    description:
      "Students cannot connect to the campus WiFi on the second floor of the library.",
  },
  {
    id: 102,
    title: "Projector broken in Lab 3",
    status: "In progress",
    priority: "High",
    description:
      "The projector in Lab 3 does not turn on and shows no light from the lamp.",
  },
  {
    id: 103,
    title: "Printer out of paper in main hall",
    status: "Open",
    priority: "Medium",
    description:
      "The shared printer near reception keeps showing a paper jam message.",
  },
  {
    id: 104,
    title: "Login issue on student portal",
    status: "In progress",
    priority: "Low",
    description:
      "Some students are unable to sign in to the student portal with their college account.",
  },
  {
    id: 105,
    title: "Air conditioning too cold in Computer Lab",
    status: "Closed",
    priority: "Low",
    description:
      "The air conditioning in the Computer Lab was set too low and has now been adjusted.",
  },
];
