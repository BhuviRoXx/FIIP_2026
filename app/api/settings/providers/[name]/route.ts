import { getSupabase } from "../../../tickets/supabase";
import { isAiProviderName } from "@/lib/ai-providers";
import { listProviders, noStoreHeaders } from "../helpers";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;

  if (!isAiProviderName(name)) {
    return Response.json(
      { error: "Provider not found" },
      { status: 404, headers: noStoreHeaders },
    );
  }

  try {
    const supabase = getSupabase();
    const { error } = await supabase
      .from("ai_providers")
      .delete()
      .eq("name", name);

    if (error) {
      console.error(`DELETE /api/settings/providers/${name} failed:`, error);
      return Response.json(
        { error: "Could not remove provider." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    const { data, error: listError } = await listProviders(supabase);

    if (listError) {
      console.error(
        `DELETE /api/settings/providers/${name} list failed:`,
        listError,
      );
      return Response.json(
        { error: "Could not remove provider." },
        { status: 500, headers: noStoreHeaders },
      );
    }

    return Response.json(
      { providers: data ?? [] },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error(`DELETE /api/settings/providers/${name} failed:`, error);
    return Response.json(
      { error: "Could not remove provider." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
