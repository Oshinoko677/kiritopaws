import { supabase, run, runPage } from "./supabase";
import { PAGE_SIZE, anyColumnFilter, likePattern, pageRange } from "./paging.mjs";
import { PRODUCT_SORTS } from "./constants";
import { currentPhoto, removeUnusedPhoto } from "./photos";

const toProduct = (p) => ({ ...p, price: Number(p.price), rating: Number(p.rating), imageUrl: p.image_url, image: p.image_url });
const toRow = ({ imageUrl, ...rest }) => ({ ...rest, image_url: imageUrl || null });

// One page of products, filtered in the database
export async function searchProducts({ q = "", category = "", sort = "", inStock = false, page = 1, size = PAGE_SIZE } = {}) {
  let query = supabase.from("products").select("*", { count: "exact" });
  if (category) query = query.ilike("category", likePattern(category).slice(1, -1));
  if (q) query = query.or(anyColumnFilter(["name", "category", "description"], q));
  if (inStock) query = query.gt("stock", 0);
  const { column, ascending } = PRODUCT_SORTS.find(({ value }) => value === sort) || PRODUCT_SORTS[0];
  if (column !== "id") query = query.order(column, { ascending, nullsFirst: false });
  // The id breaks ties so pages never overlap
  const { rows, total } = await runPage(query.order("id").range(...pageRange(page, size)));
  return { products: rows.map(toProduct), total };
}

export async function fetchPopularProducts(limit) {
  const query = supabase.from("products").select("*").order("sold", { ascending: false, nullsFirst: false }).order("id").limit(limit);
  return (await run(query)).map(toProduct);
}

// The database cannot compare two columns in a filter, so the caller checks old_price > price
export async function fetchProductsWithOldPrice() {
  const query = supabase.from("products").select("*").gt("old_price", 0).order("id");
  return (await run(query)).map(toProduct);
}

export async function fetchProductsByIds(ids) {
  return (await run(supabase.from("products").select("*").in("id", ids))).map(toProduct);
}

export async function fetchRelatedProducts(product, limit = 4) {
  if (!product.category) return [];
  const query = supabase.from("products").select("*").eq("category", product.category).neq("id", product.id).order("id").limit(limit);
  return (await run(query)).map(toProduct);
}

export async function fetchProductById(id) {
  if (!/^\d+$/.test(String(id))) return null;
  const data = await run(supabase.from("products").select("*").eq("id", id).maybeSingle());
  return data ? toProduct(data) : null;
}

export const createProduct = (d) => run(supabase.from("products").insert(toRow(d)).select().single());
export async function updateProduct(id, d) {
  const before = await currentPhoto("products", id);
  const row = await run(supabase.from("products").update(toRow(d)).eq("id", id).select().single());
  if (before !== row.image_url) await removeUnusedPhoto(before);
  return row;
}

export async function deleteProduct(id) {
  const row = await run(supabase.from("products").delete().eq("id", id).select().single());
  await removeUnusedPhoto(row.image_url);
  return row;
}
