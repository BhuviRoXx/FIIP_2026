import { connection } from "next/server";
import { getSupabase } from "./supabase";
import { sendNewTicketEmail } from "@/lib/email";
import type { TicketPriority } from "@/lib/tickets";

const ticketColumns =
  "id, title, description, status, priority, assigned_to, created_at";

const priorities: TicketPriority[] = ["Low", "Medium", "High"];

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  await connection();

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("tickets")
      .select(ticketColumns)
      .order("id", { ascending: true });

    if (error) {
      console.error("GET /api/tickets failed:", error);
      return Response.json(
        { error: "Could not load tickets." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    return Response.json(
      { tickets: data ?? [] },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("GET /api/tickets failed:", error);
    return Response.json(
      { error: "Could not load tickets." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    console.error("POST /api/tickets: invalid request body:", error);
    return Response.json(
      { error: "Could not create ticket." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const payload = (body ?? {}) as {
    title?: unknown;
    description?: unknown;
    priority?: unknown;
  };

  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const description =
    typeof payload.description === "string" ? payload.description.trim() : "";
  const priority = payload.priority;

  if (title === "") {
    return Response.json(
      { error: "Please enter a title" },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (!priorities.includes(priority as TicketPriority)) {
    return Response.json(
      { error: "Please choose a valid priority." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("tickets")
      .insert({
        title,
        description,
        priority: priority as TicketPriority,
        status: "Open",
      })
      .select(ticketColumns)
      .single();

    if (error) {
      console.error("POST /api/tickets failed:", error);
      return Response.json(
        { error: "Could not create ticket." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    try {
      await sendNewTicketEmail(data);
    } catch (emailError) {
      const rawMessage =
        emailError instanceof Error ? emailError.message : String(emailError);
      const secret = process.env.GMAIL_APP_PASSWORD;
      const safeMessage = secret
        ? rawMessage.split(secret).join("[redacted]")
        : rawMessage;
      console.error(
        `POST /api/tickets: failed to send email for ticket ${data.id}: ${safeMessage}`,
      );
    }

    return Response.json(
      { ticket: data },
      { status: 201, headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("POST /api/tickets failed:", error);
    return Response.json(
      { error: "Could not create ticket." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
