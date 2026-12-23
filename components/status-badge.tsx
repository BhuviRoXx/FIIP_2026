import type { TicketStatus } from "@/lib/tickets";

type StatusBadgeProps = {
  status: TicketStatus;
};

const styles: Record<TicketStatus, string> = {
  Open: "bg-blue-600 text-white",
  "In progress": "border border-blue-600 bg-white text-blue-700",
  Closed: "bg-neutral-100 text-neutral-600",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
