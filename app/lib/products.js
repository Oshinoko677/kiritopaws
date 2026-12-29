import { supabase, run } from "./supabase";

const toProduct = (p) => ({ ...p, price: Number(p.price), rating: Number(p.rating), imageUrl: p.image_url, image: p.image_url });
const toRow = ({ imageUrl, ...rest }) => ({ ...rest, image_url: imageUrl || null });

export async function fetchAllProducts() {
  return (await run(supabase.from("products").select("*").order("id"))).map(toProduct);
}

export async function fetchProductById(id) {
  if (!/^\d+$/.test(String(id))) return null;
  const data = await run(supabase.from("products").select("*").eq("id", id).maybeSingle());
  return data ? toProduct(data) : null;
}

export const createProduct = (d) => run(supabase.from("products").insert(toRow(d)).select().single());
export const updateProduct = (id, d) => run(supabase.from("products").update(toRow(d)).eq("id", id).select().single());
export const deleteProduct = (id) => run(supabase.from("products").delete().eq("id", id).select().single());
