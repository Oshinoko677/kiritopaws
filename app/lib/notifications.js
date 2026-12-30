import { supabase, run } from "./supabase";

export const fetchNotifications = () =>
  run(supabase.from("notifications").select("*").order("created_at", { ascending: false }).order("id", { ascending: false }).limit(50));

export async function countUnread() {
  const { count, error } = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("read", false);
  if (error) throw new Error(error.message);
  return count || 0;
}

export const markRead = (ids) => run(supabase.from("notifications").update({ read: true }).in("id", ids));
