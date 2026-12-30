"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import StatusBadge from "@/components/status-badge";
import { searchTickets } from "@/lib/search";
import type { Ticket, TicketStatus } from "@/lib/tickets";

type StatusFilter = "All" | TicketStatus;

const statusFilters: StatusFilter[] = ["All", "Open", "In progress", "Closed"];

export default function Home() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  useEffect(() => {
    let cancelled = false;

    async function loadTickets() {
      setLoading(true);
      setLoadError("");

      try {
        const response = await fetch("/api/tickets", { cache: "no-store" });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.error || "Could not load tickets.");
        }

        if (!cancelled) {
          setTickets(Array.isArray(data?.tickets) ? data.tickets : []);
        }
      } catch (error) {
        console.error("Failed to load tickets:", error);
        if (!cancelled) {
          setLoadError("Could not load tickets. Please refresh and try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredTickets = searchTickets(tickets, query).filter(
    (ticket) => statusFilter === "All" || ticket.status === statusFilter,
  );

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="w-full bg-blue-600">
        <div className="mx-auto max-w-3xl px-6 py-4">
          <span className="text-lg font-bold text-white">Support Desk</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-neutral-900">Support Desk</h1>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/settings"
              className="rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
            >
              Settings
            </Link>
            <Link
              href="/tickets/new"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              New Ticket
            </Link>
          </div>
        </div>
        <p className="mt-2 text-sm text-neutral-600">
          Report problems with college facilities and track their progress.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="flex-1">
            <span className="sr-only">Search tickets by title</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by title"
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-blue-600 focus:outline-none"
            />
          </label>
          <label>
            <span className="sr-only">Filter tickets by status</span>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-blue-600 focus:outline-none sm:w-44"
            >
              {statusFilters.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="mt-4 rounded-lg border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-neutral-600">
            Loading tickets...
          </div>
        ) : loadError ? (
          <div className="mt-4 rounded-lg border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-red-600">
            {loadError}
          </div>
        ) : (
          <>
            <p className="mt-4 text-sm font-medium text-neutral-700">
              {filteredTickets.length}{" "}
              {filteredTickets.length === 1 ? "ticket" : "tickets"}
            </p>

            {filteredTickets.length > 0 ? (
              <div className="mt-2 overflow-hidden rounded-lg border border-neutral-200 bg-white">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-white text-neutral-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">ID</th>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        className="border-t border-neutral-200 first:border-t-0 hover:bg-neutral-50"
                      >
                        <td className="px-4 py-3 text-neutral-600">
                          {ticket.id}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/tickets/${ticket.id}`}
                            className="font-medium text-neutral-900 hover:text-blue-600 hover:underline"
                          >
                            {ticket.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={ticket.status} />
                        </td>
                        <td
                          className={`px-4 py-3 text-neutral-600 ${
                            ticket.priority === "High" ? "font-bold" : ""
                          }`}
                        >
                          {ticket.priority}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="mt-2 rounded-lg border border-neutral-200 bg-white px-4 py-6 text-center text-sm text-neutral-600">
                No tickets match your search
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
