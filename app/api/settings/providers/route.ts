import { connection } from "next/server";
import { getSupabase } from "../../tickets/supabase";
import { isAiProviderName } from "@/lib/ai-providers";
import { encryptApiKey, isHttpsAddress } from "@/lib/settings-crypto";
import {
  listProviders,
  noStoreHeaders,
  providerColumns,
} from "./helpers";

export async function GET() {
  await connection();

  try {
    const supabase = getSupabase();
    const { data, error } = await listProviders(supabase);

    if (error) {
      console.error("GET /api/settings/providers failed:", error);
      return Response.json(
        { error: "Could not load providers." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    return Response.json(
      { providers: data ?? [] },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("GET /api/settings/providers failed:", error);
    return Response.json(
      { error: "Could not load providers." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    console.error("POST /api/settings/providers: invalid request body:", error);
    return Response.json(
      { error: "Could not save provider." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: "Could not save provider." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const payload = body as {
    name?: unknown;
    address?: unknown;
    model?: unknown;
    apiKey?: unknown;
  };

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const address =
    typeof payload.address === "string" ? payload.address.trim() : "";
  const model = typeof payload.model === "string" ? payload.model.trim() : "";
  const apiKey = typeof payload.apiKey === "string" ? payload.apiKey.trim() : "";

  if (!isAiProviderName(name)) {
    return Response.json(
      { error: "Please choose a valid provider." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (!address.startsWith("https://") || !isHttpsAddress(address)) {
    return Response.json(
      { error: "Address must start with https://." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (address.length > 2000) {
    return Response.json(
      { error: "Address is too long." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (model === "" || model.length > 200) {
    return Response.json(
      { error: "Please enter a valid model name." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (apiKey === "") {
    return Response.json(
      { error: "Please paste an API key." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (apiKey.length < 4 || apiKey.length > 10000) {
    return Response.json(
      { error: "Please paste a valid API key." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  let secret: string;

  try {
    secret = encryptApiKey(apiKey);
  } catch (error) {
    console.error("POST /api/settings/providers: encryption failed:", error);
    return Response.json(
      { error: "Could not save provider. Check the server encryption settings." },
      { status: 500, headers: noStoreHeaders },
    );
  }

  const hint = apiKey.slice(-4);

  try {
    const supabase = getSupabase();

    const { data: existing, error: existingError } = await supabase
      .from("ai_providers")
      .select("active")
      .eq("name", name)
      .maybeSingle();

    if (existingError) {
      console.error(
        "POST /api/settings/providers: could not load existing provider:",
        existingError,
      );
      return Response.json(
        { error: "Could not save provider." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    const { data, error } = await supabase
      .from("ai_providers")
      .upsert(
        {
          name,
          address,
          model,
          secret,
          hint,
          active: existing?.active ?? false,
        },
        { onConflict: "name" },
      )
      .select(providerColumns)
      .single();

    if (error || !data) {
      console.error("POST /api/settings/providers failed:", error);
      return Response.json(
        { error: "Could not save provider." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    return Response.json(
      { provider: data },
      { status: 201, headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("POST /api/settings/providers failed:", error);
    return Response.json(
      { error: "Could not save provider." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
