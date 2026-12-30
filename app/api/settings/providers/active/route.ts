import { getSupabase } from "../../../tickets/supabase";
import { isAiProviderName } from "@/lib/ai-providers";
import { listProviders, noStoreHeaders } from "../helpers";

export async function PUT(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Could not update active provider." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: "Could not update active provider." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const payload = body as { name?: unknown };
  const name = payload.name;

  if (name !== null && typeof name !== "string") {
    return Response.json(
      { error: "Please choose a valid provider." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (typeof name === "string" && !isAiProviderName(name)) {
    return Response.json(
      { error: "Please choose a valid provider." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  try {
    const supabase = getSupabase();

    if (typeof name === "string") {
      const { data: existing, error: existingError } = await supabase
        .from("ai_providers")
        .select("name")
        .eq("name", name)
        .maybeSingle();

      if (existingError) {
        console.error(
          "PUT /api/settings/providers/active: could not load provider:",
          existingError,
        );
        return Response.json(
          { error: "Could not update active provider." },
          { status: 500, headers: noStoreHeaders },
        );
      }

      if (!existing) {
        return Response.json(
          { error: "Please choose a valid provider." },
          { status: 400, headers: noStoreHeaders },
        );
      }
    }

    const { error: clearError } = await supabase
      .from("ai_providers")
      .update({ active: false })
      .eq("active", true);

    if (clearError) {
      console.error(
        "PUT /api/settings/providers/active: could not clear active provider:",
        clearError,
      );
      return Response.json(
        { error: "Could not update active provider." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    if (typeof name === "string") {
      const { error: setError } = await supabase
        .from("ai_providers")
        .update({ active: true })
        .eq("name", name);

      if (setError) {
        console.error(
          "PUT /api/settings/providers/active: could not set active provider:",
          setError,
        );
        return Response.json(
          { error: "Could not update active provider." },
          { status: 500, headers: noStoreHeaders },
        );
      }
    }

    const { data, error } = await listProviders(supabase);

    if (error) {
      console.error("PUT /api/settings/providers/active list failed:", error);
      return Response.json(
        { error: "Could not update active provider." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    return Response.json(
      { providers: data ?? [] },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("PUT /api/settings/providers/active failed:", error);
    return Response.json(
      { error: "Could not update active provider." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
