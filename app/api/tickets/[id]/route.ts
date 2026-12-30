import { connection } from "next/server";
import { getSupabase } from "../supabase";
import { createReply } from "../reply";
import type { TicketPriority, TicketStatus } from "@/lib/tickets";

const ticketColumns =
  "id, title, description, status, priority, assigned_to, created_at";

const statuses: TicketStatus[] = ["Open", "In progress", "Closed"];
const priorities: TicketPriority[] = ["Low", "Medium", "High"];

const noStoreHeaders = { "Cache-Control": "no-store" };
const idPattern = /^[1-9]\d{0,17}$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connection();

  const { id } = await params;

  if (!idPattern.test(id)) {
    return Response.json(
      { error: "Ticket not found" },
      { status: 404, headers: noStoreHeaders },
    );
  }

  try {
    const supabase = getSupabase();
    const { data: ticket, error } = await supabase
      .from("tickets")
      .select(ticketColumns)
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error(`GET /api/tickets/${id} failed:`, error);
      return Response.json(
        { error: "Could not load ticket." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    if (!ticket) {
      return Response.json(
        { error: "Ticket not found" },
        { status: 404, headers: noStoreHeaders },
      );
    }

    const [usersResult, repliesResult] = await Promise.all([
      supabase
        .from("users")
        .select("id, name")
        .order("id", { ascending: true }),
      supabase
        .from("replies")
        .select("id, ticket_id, body, created_at")
        .eq("ticket_id", id)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true }),
    ]);

    if (usersResult.error) {
      console.error(`GET /api/tickets/${id} users failed:`, usersResult.error);
      return Response.json(
        { error: "Could not load ticket." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    if (repliesResult.error) {
      console.error(
        `GET /api/tickets/${id} replies failed:`,
        repliesResult.error,
      );
      return Response.json(
        { error: "Could not load ticket." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    return Response.json(
      {
        ticket,
        users: usersResult.data ?? [],
        replies: repliesResult.data ?? [],
      },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error(`GET /api/tickets/${id} failed:`, error);
    return Response.json(
      { error: "Could not load ticket." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!idPattern.test(id)) {
    return Response.json(
      { error: "Ticket not found" },
      { status: 404, headers: noStoreHeaders },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    console.error(`PATCH /api/tickets/${id}: invalid request body:`, error);
    return Response.json(
      { error: "Could not save changes." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: "Could not save changes." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const payload = body as {
    status?: unknown;
    priority?: unknown;
    assigned_to?: unknown;
  };

  const hasStatus = Object.prototype.hasOwnProperty.call(payload, "status");
  const hasPriority = Object.prototype.hasOwnProperty.call(payload, "priority");
  const hasAssignedTo = Object.prototype.hasOwnProperty.call(
    payload,
    "assigned_to",
  );

  if (!hasStatus && !hasPriority && !hasAssignedTo) {
    return Response.json(
      { error: "No changes provided." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const updates: {
    status?: TicketStatus;
    priority?: TicketPriority;
    assigned_to?: number | null;
  } = {};

  if (hasStatus) {
    if (
      typeof payload.status !== "string" ||
      !statuses.includes(payload.status as TicketStatus)
    ) {
      return Response.json(
        { error: "Please choose a valid status." },
        { status: 400, headers: noStoreHeaders },
      );
    }
    updates.status = payload.status as TicketStatus;
  }

  if (hasPriority) {
    if (
      typeof payload.priority !== "string" ||
      !priorities.includes(payload.priority as TicketPriority)
    ) {
      return Response.json(
        { error: "Please choose a valid priority." },
        { status: 400, headers: noStoreHeaders },
      );
    }
    updates.priority = payload.priority as TicketPriority;
  }

  let assignedTo: number | null | undefined;

  if (hasAssignedTo) {
    const raw = payload.assigned_to;

    if (raw === null) {
      assignedTo = null;
    } else if (
      typeof raw === "number" &&
      Number.isInteger(raw) &&
      Number.isSafeInteger(raw) &&
      raw > 0
    ) {
      assignedTo = raw;
    } else if (typeof raw === "string" && /^[1-9]\d*$/.test(raw)) {
      const parsed = Number(raw);
      assignedTo = Number.isSafeInteger(parsed) ? parsed : undefined;
    }

    if (assignedTo === undefined) {
      return Response.json(
        { error: "Please choose a valid staff member." },
        { status: 400, headers: noStoreHeaders },
      );
    }

    updates.assigned_to = assignedTo;
  }

  try {
    const supabase = getSupabase();

    if (hasAssignedTo && assignedTo !== null) {
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("id")
        .eq("id", assignedTo)
        .maybeSingle();

      if (userError) {
        console.error(
          `PATCH /api/tickets/${id}: could not check staff member:`,
          userError,
        );
        return Response.json(
          { error: "Could not save changes." },
          { status: 500, headers: noStoreHeaders },
        );
      }

      if (!user) {
        return Response.json(
          { error: "Please choose a valid staff member." },
          { status: 400, headers: noStoreHeaders },
        );
      }
    }

    const { data, error } = await supabase
      .from("tickets")
      .update(updates)
      .eq("id", id)
      .select(ticketColumns)
      .maybeSingle();

    if (error) {
      console.error(`PATCH /api/tickets/${id} failed:`, error);
      return Response.json(
        { error: "Could not save changes." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    if (!data) {
      return Response.json(
        { error: "Ticket not found" },
        { status: 404, headers: noStoreHeaders },
      );
    }

    return Response.json(
      { ticket: data },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error(`PATCH /api/tickets/${id} failed:`, error);
    return Response.json(
      { error: "Could not save changes." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return createReply(request, id);
}
