import { supabase, run, runPage } from "./supabase";
import { ADMIN_PAGE_SIZE, pageRange } from "./paging.mjs";

const toOrder = (o) => ({
  id: o.id, status: o.status, total: Number(o.total), fullName: o.full_name, phone: o.phone,
  address: o.address, createdAt: o.created_at,
  paymentMethod: o.payment_method || "Cash on delivery", paymentStatus: o.payment_status || "Unpaid", paymentRef: o.payment_ref,
  items: (o.order_items || []).map((i) => ({ productId: i.product_id, name: i.name, qty: i.qty, price: Number(i.price) })),
});
const select = (options) =>
  supabase.from("orders").select("*, order_items(*)", options)
    .order("created_at", { ascending: false }).order("id", { ascending: false });

export async function fetchMyOrders() {
  const { data } = await supabase.auth.getUser();
  return (await run(select().eq("user_id", data.user?.id))).map(toOrder);
}

export async function fetchOrdersPage(page) {
  const { rows, total } = await runPage(select({ count: "exact" }).range(...pageRange(page, ADMIN_PAGE_SIZE)));
  return { orders: rows.map(toOrder), total };
}

// The database decides who may set which status
export async function setOrderStatus(id, status) {
  await run(supabase.rpc("set_order_status", { p_id: id, p_status: status }));
  return fetchOrder(id);
}

export async function markRefunded(id) {
  await run(supabase.rpc("mark_order_refunded", { p_id: id }));
  return fetchOrder(id);
}

export async function fetchOrder(id) {
  return toOrder(await run(supabase.from("orders").select("*, order_items(*)").eq("id", id).single()));
}

export const cancelOrder = (id) => setOrderStatus(id, "Cancelled");
