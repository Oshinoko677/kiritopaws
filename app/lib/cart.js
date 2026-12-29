import { getUser } from "./auth";
import { fetchProductById } from "./products";
import { supabase, run } from "./supabase";

// The cart stays in this browser, one per user
const key = () => "kp_cart_" + getUser()?.id;
const read = () => { try { return JSON.parse(localStorage.getItem(key())) || []; } catch { return []; } };
function save(items) {
  localStorage.setItem(key(), JSON.stringify(items));
  return {
    items,
    itemCount: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + i.qty * i.price, 0),
  };
}

async function checkStock(productId, qty) {
  const p = await fetchProductById(productId);
  if (!p) throw new Error("This product is no longer available.");
  if (qty > p.stock) throw new Error(`Only ${p.stock} of ${p.name} in stock.`);
  return p;
}

export const getCart = async () => save(read());
export async function addToCart(productId, qty = 1) {
  const items = read();
  const found = items.find((i) => i.productId === productId);
  const p = await checkStock(productId, (found?.qty || 0) + qty);
  if (found) found.qty += qty;
  else {
    items.push({ productId, name: p.name, price: p.price, imageUrl: p.imageUrl, qty });
  }
  return save(items);
}
export async function updateCartItem(productId, qty) {
  const current = read().find((i) => i.productId === productId);
  // Lowering a quantity is always allowed
  if (current && qty > current.qty) await checkStock(productId, qty);
  return save(read().map((i) => (i.productId === productId ? { ...i, qty } : i)));
}
export const removeCartItem = async (productId) => save(read().filter((i) => i.productId !== productId));
export const clearCart = async () => save([]);

export async function checkout({ fullName, phone, address }) {
  await run(supabase.rpc("place_order", {
    p_name: fullName, p_phone: phone, p_address: address,
    p_items: read().map((i) => ({ id: i.productId, qty: i.qty })),
  }));
  save([]);
}
