import { supabase, run } from "./supabase";

export async function getAdminStats() {
  return run(supabase.rpc("admin_stats"));
}
