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

export const getCart = async () => save(read());
export async function addToCart(productId, qty = 1) {
  const items = read();
  const found = items.find((i) => i.productId === productId);
  if (found) found.qty += qty;
  else {
    const p = await fetchProductById(productId);
    items.push({ productId, name: p.name, price: p.price, imageUrl: p.imageUrl, qty });
  }
  return save(items);
}
export const updateCartItem = async (productId, qty) =>
  save(read().map((i) => (i.productId === productId ? { ...i, qty } : i)));
export const removeCartItem = async (productId) => save(read().filter((i) => i.productId !== productId));
export const clearCart = async () => save([]);

export async function checkout({ fullName, phone, address }) {
  await run(supabase.rpc("place_order", {
    p_name: fullName, p_phone: phone, p_address: address,
    p_items: read().map((i) => ({ id: i.productId, qty: i.qty })),
  }));
  save([]);
}
