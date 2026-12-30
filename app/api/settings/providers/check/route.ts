import { isHttpsAddress } from "@/lib/settings-crypto";

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Could not check key." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const payload = (body ?? {}) as { address?: unknown; apiKey?: unknown };
  const address =
    typeof payload.address === "string" ? payload.address.trim() : "";
  const apiKey = typeof payload.apiKey === "string" ? payload.apiKey.trim() : "";

  if (!address.startsWith("https://") || !isHttpsAddress(address)) {
    return Response.json(
      { error: "Address must start with https://." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (apiKey === "") {
    return Response.json(
      { error: "Please paste an API key." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const url = `${address.replace(/\/+$/, "")}/models`;

  let response: Response;

  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    console.error("POST /api/settings/providers/check failed:", error);
    return Response.json(
      { error: "Could not reach the provider. Please check the address and try again." },
      { status: 502, headers: noStoreHeaders },
    );
  }

  if (response.status === 401 || response.status === 403) {
    return Response.json(
      { error: "The API key was refused by the provider." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  if (!response.ok) {
    return Response.json(
      { error: `The provider refused the request (status ${response.status}).` },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const data = await response.json().catch(() => null);
  const rawModels: unknown[] = Array.isArray(data?.data)
    ? data.data
    : Array.isArray(data?.models)
      ? data.models
      : [];

  const models = rawModels
    .map((item) => {
      if (typeof item === "string") {
        return item;
      }
      if (item && typeof item === "object") {
        const record = item as { id?: unknown; name?: unknown };
        if (typeof record.id === "string") {
          return record.id;
        }
        if (typeof record.name === "string") {
          return record.name;
        }
      }
      return null;
    })
    .filter((model): model is string => typeof model === "string" && model !== "")
    .sort((a, b) => a.localeCompare(b));

  return Response.json({ models }, { headers: noStoreHeaders });
}
