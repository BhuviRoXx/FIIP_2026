import { connection } from "next/server";
import { getSupabase } from "../supabase";

const ticketColumns =
  "id, title, description, status, priority, assigned_to, created_at";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connection();

  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return Response.json(
      { error: "Ticket not found" },
      { status: 404, headers: noStoreHeaders },
    );
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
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
    console.error(`GET /api/tickets/${id} failed:`, error);
    return Response.json(
      { error: "Could not load ticket." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
