import { supabase, run, runPage } from "./supabase";
import { ADMIN_PAGE_SIZE, pageRange } from "./paging.mjs";

const toUser = (p) => ({ id: p.id, ownerName: p.owner_name, email: p.email, role: p.role });

export async function fetchUsersPage(page) {
  const query = supabase.from("profiles").select("*", { count: "exact" }).order("email").order("id");
  const { rows, total } = await runPage(query.range(...pageRange(page, ADMIN_PAGE_SIZE)));
  return { users: rows.map(toUser), total };
}

export const setUserRole = (id, role) => run(supabase.rpc("set_user_role", { p_id: id, p_role: role }));
