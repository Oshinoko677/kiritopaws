import { supabase, run, runPage } from "./supabase";
import { ADMIN_PAGE_SIZE, pageRange } from "./paging.mjs";

const toOrder = (o) => ({
  id: o.id, status: o.status, total: Number(o.total), fullName: o.full_name, phone: o.phone,
  address: o.address, createdAt: o.created_at,
  items: (o.order_items || []).map((i) => ({ productId: i.product_id, name: i.name, qty: i.qty, price: Number(i.price) })),
});
const orders = () => supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
const toUser = (p) => ({ id: p.id, ownerName: p.owner_name, email: p.email, role: p.role });

export async function fetchOrdersPage(page) {
  const query = supabase.from("orders").select("*, order_items(*)", { count: "exact" })
    .order("created_at", { ascending: false }).order("id", { ascending: false });
  const { rows, total } = await runPage(query.range(...pageRange(page, ADMIN_PAGE_SIZE)));
  return { orders: rows.map(toOrder), total };
}

export async function fetchUsersPage(page) {
  const query = supabase.from("profiles").select("*", { count: "exact" }).order("email").order("id");
  const { rows, total } = await runPage(query.range(...pageRange(page, ADMIN_PAGE_SIZE)));
  return { users: rows.map(toUser), total };
}

// Keeps the paths the order and user pages already call
export async function apiFetch(path, options = {}) {
  const body = options.body ? JSON.parse(options.body) : {};
  const [, a, b, c, d] = path.split("/");

  if (path === "/orders/my") {
    const { data } = await supabase.auth.getUser();
    return (await run(orders().eq("user_id", data.user?.id))).map(toOrder);
  }
  if (a === "orders" && (c === "status" || c === "cancel")) {
    await run(supabase.rpc("set_order_status", { p_id: Number(b), p_status: c === "cancel" ? "Cancelled" : body.status }));
    return toOrder(await run(supabase.from("orders").select("*, order_items(*)").eq("id", b).single()));
  }
  if (a === "auth" && d === "role") return run(supabase.rpc("set_user_role", { p_id: c, p_role: body.role }));
  throw new Error("Unknown request: " + path);
}
