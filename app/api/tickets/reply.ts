import { getSupabase } from "./supabase";
import { sendReplyEmail } from "@/lib/email";

const noStoreHeaders = { "Cache-Control": "no-store" };
const idPattern = /^[1-9]\d{0,17}$/;

function safeErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  const secret = process.env.GMAIL_APP_PASSWORD;
  return secret ? message.split(secret).join("[redacted]") : message;
}

export async function createReply(request: Request, id: string) {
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
    console.error(`POST /api/tickets/${id}/replies: invalid request body:`, error);
    return Response.json(
      { error: "Could not save reply." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const payload = (body ?? {}) as { body?: unknown };
  const replyBody = typeof payload.body === "string" ? payload.body.trim() : "";

  if (replyBody === "") {
    return Response.json(
      { error: "Please enter a reply." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (replyBody.length > 5000) {
    return Response.json(
      { error: "Reply is too long." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  try {
    const supabase = getSupabase();
    const { data: ticket, error: ticketError } = await supabase
      .from("tickets")
      .select("id, title")
      .eq("id", id)
      .maybeSingle();

    if (ticketError) {
      console.error(
        `POST /api/tickets/${id}/replies: could not load ticket:`,
        ticketError,
      );
      return Response.json(
        { error: "Could not save reply." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    if (!ticket) {
      return Response.json(
        { error: "Ticket not found" },
        { status: 404, headers: noStoreHeaders },
      );
    }

    const { data: reply, error: insertError } = await supabase
      .from("replies")
      .insert({ ticket_id: ticket.id, body: replyBody })
      .select("id, ticket_id, body, created_at")
      .single();

    if (insertError || !reply) {
      console.error(
        `POST /api/tickets/${id}/replies failed:`,
        insertError,
      );
      return Response.json(
        { error: "Could not save reply." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    try {
      await sendReplyEmail({ id: ticket.id, title: ticket.title }, replyBody);
      return Response.json(
        { reply, emailSent: true },
        { status: 201, headers: noStoreHeaders },
      );
    } catch (emailError) {
      console.error(
        `POST /api/tickets/${id}/replies: failed to send email: ${safeErrorMessage(emailError)}`,
      );
      return Response.json(
        {
          reply,
          emailSent: false,
          warning: "Reply saved, but the email could not be sent.",
        },
        { status: 201, headers: noStoreHeaders },
      );
    }
  } catch (error) {
    console.error(`POST /api/tickets/${id}/replies failed:`, error);
    return Response.json(
      { error: "Could not save reply." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
