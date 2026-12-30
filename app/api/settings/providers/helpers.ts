import type { SupabaseClient } from "@supabase/supabase-js";

export const providerColumns = "name, address, model, hint, active";

export const noStoreHeaders = { "Cache-Control": "no-store" };

export function listProviders(supabase: SupabaseClient) {
  return supabase
    .from("ai_providers")
    .select(providerColumns)
    .order("name", { ascending: true });
}
