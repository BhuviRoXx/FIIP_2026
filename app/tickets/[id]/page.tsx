"use client";

import Link from "next/link";
import { Suspense, use, type ReactNode } from "react";
import StatusBadge from "@/components/status-badge";
import { useTickets } from "@/components/tickets-provider";

type TicketPageProps = {
  params: Promise<{ id: string }>;
};

export default function TicketPage({ params }: TicketPageProps) {
  return (
    <Suspense fallback={<TicketShell />}>
      <TicketDetails params={params} />
    </Suspense>
  );
}

function TicketDetails({ params }: TicketPageProps) {
  const { id } = use(params);
  const { tickets } = useTickets();
  const ticket = tickets.find((item) => String(item.id) === id);

  if (!ticket) {
    return (
      <TicketShell>
        <div className="mt-6 rounded-lg border border-neutral-200 bg-white px-6 py-8 text-center">
          <h1 className="text-lg font-bold text-neutral-900">
            Ticket not found
          </h1>
        </div>
      </TicketShell>
    );
  }

  return (
    <TicketShell>
      <div className="mt-6 rounded-lg border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold text-neutral-900">
            {ticket.title}
          </h1>
          <StatusBadge status={ticket.status} />
        </div>

        <p className="mt-4 text-sm text-neutral-600">
          Priority:{" "}
          <span
            className={
              ticket.priority === "High"
                ? "font-bold text-neutral-900"
                : "font-medium text-neutral-700"
            }
          >
            {ticket.priority}
          </span>
        </p>

        <div className="mt-5 border-t border-neutral-200 pt-5">
          <h2 className="text-sm font-medium text-neutral-700">Description</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            {ticket.description}
          </p>
        </div>
      </div>
    </TicketShell>
  );
}

function TicketShell({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="w-full bg-blue-600">
        <div className="mx-auto max-w-3xl px-6 py-4">
          <span className="text-lg font-bold text-white">Support Desk</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Back to list
        </Link>
        {children}
      </main>
    </div>
  );
}
