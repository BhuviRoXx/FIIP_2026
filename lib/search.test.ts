import assert from "node:assert/strict";
import test from "node:test";
import { searchTickets } from "./search.ts";
import type { Ticket } from "./tickets";

const sampleTickets: Ticket[] = [
  {
    id: 101,
    title: "WiFi not working in Library",
    description: "Students cannot connect to the campus WiFi.",
    status: "Open",
    priority: "High",
    assigned_to: null,
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 102,
    title: "Projector broken in Lab 3",
    description: "The projector in Lab 3 does not turn on.",
    status: "In progress",
    priority: "High",
    assigned_to: null,
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 103,
    title: "Printer out of paper in main hall",
    description: "The shared printer shows a paper jam message.",
    status: "Open",
    priority: "Medium",
    assigned_to: null,
    created_at: "2026-01-01T00:00:00Z",
  },
];

test('searching "lab" finds the ticket with "Lab" in its title, and only that one', () => {
  const results = searchTickets(sampleTickets, "lab");

  assert.equal(results.length, 1);
  assert.equal(results[0].id, 102);
  assert.equal(results[0].title, "Projector broken in Lab 3");
});
