import { getUser } from "./auth";
import { isSelected, summarize, withCurrentProducts, withSelection } from "./cartItems.mjs";
import { ONLINE } from "./payments";
import { fetchProductById, fetchProductsByIds } from "./products";
import { supabase, run } from "./supabase";

// The cart stays in this browser, one per user
const key = () => "kp_cart_" + getUser()?.id;
const read = () => { try { return JSON.parse(localStorage.getItem(key())) || []; } catch { return []; } };
function save(items) {
  localStorage.setItem(key(), JSON.stringify(items));
  return summarize(items);
}

async function checkStock(productId, qty) {
  const p = await fetchProductById(productId);
  if (!p) throw new Error("This product is no longer available.");
  if (qty > p.stock) throw new Error(`Only ${p.stock} of ${p.name} in stock.`);
  return p;
}

export const getCart = async () => save(read());

// Saved prices go stale when an admin changes them
export async function refreshPrices() {
  const ids = read().map((i) => i.productId);
  if (ids.length === 0) return summarize([]);
  const products = await fetchProductsByIds(ids);
  // Read again, in case the cart changed while we waited
  return save(withCurrentProducts(read(), products));
}
export async function addToCart(productId, qty = 1) {
  const items = read();
  const found = items.find((i) => i.productId === productId);
  const p = await checkStock(productId, (found?.qty || 0) + qty);
  if (found) {
    found.qty += qty;
    found.selected = true; // adding it again means they want it
  } else {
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
export const selectCartItem = async (productId, selected) => save(withSelection(read(), productId, selected));
export const clearCart = async () => save([]);

// Orders the selected items. The others stay in the cart.
export async function checkout({ fullName, phone, address, shownTotal, payment }) {
  const { selectedItems: ordered, total } = await refreshPrices();
  // Never place an order for a different amount than the shopper saw
  if (total !== shownTotal) throw new Error("Prices have changed. Check the new total, then place your order again.");
  const orderId = await run(supabase.rpc("place_order", {
    p_name: fullName, p_phone: phone, p_address: address,
    p_items: ordered.map((i) => ({ id: i.productId, qty: i.qty })),
    ...(ONLINE.includes(payment) && { p_payment: payment }),
  }));
  const bought = new Set(ordered.map((i) => i.productId));
  save(read().filter((i) => !bought.has(i.productId)));
  return orderId;
}
