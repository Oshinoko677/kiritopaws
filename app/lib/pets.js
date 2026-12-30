import { supabase, run, runPage } from "./supabase";
import { PAGE_SIZE, anyColumnFilter, likePattern, pageRange } from "./paging.mjs";
import { currentPhoto, removeUnusedPhoto } from "./photos";

const toPet = (p) => ({ ...p, imageUrl: p.image_url, ownerName: p.owner_name, ownerId: p.owner_id });
// One page, newest first. The id breaks ties so pages never overlap.
async function paged(query, page, size) {
  const sorted = query.order("created_at", { ascending: false }).order("id", { ascending: false });
  const { rows, total } = await runPage(sorted.range(...pageRange(page, size)));
  return { pets: rows.map(toPet), total };
}
const select = () => supabase.from("pets").select("*", { count: "exact" });

export const petsApi = {
  countAdopted: async () => {
    const { total } = await runPage(
      supabase.from("pets").select("id", { count: "exact", head: true }).eq("adopted", true)
    );
    return total;
  },
  // adopted: true, false, or null for both
  search: ({ adopted = false, type = "", location = "", q = "", page = 1, size = PAGE_SIZE } = {}) => {
    let query = select();
    if (adopted !== null) query = query.eq("adopted", adopted);
    if (type) query = query.eq("type", type);
    if (location) query = query.ilike("location", likePattern(location));
    if (q) query = query.or(anyColumnFilter(["name", "owner_name"], q));
    return paged(query, page, size);
  },
  getById: async (id) => {
    if (!/^\d+$/.test(String(id))) return null;
    const pet = await run(supabase.from("pets").select("*").eq("id", id).maybeSingle());
    if (!pet) return null;
    // contact is only readable when logged in
    const { data } = await supabase.from("pet_contacts").select("contact").eq("pet_id", id).maybeSingle();
    return { ...toPet(pet), contact: data?.contact };
  },
  getMyPets: async ({ page = 1, size = PAGE_SIZE } = {}) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw new Error("Please log in to see your pets.");
    return paged(select().eq("owner_id", data.user.id), page, size);
  },
  create: ({ imageUrl, contact, ...pet }) =>
    run(supabase.rpc("create_pet", { p_pet: { ...pet, image_url: imageUrl }, p_contact: contact })),
  update: async (id, { imageUrl, contact, ...pet }) => {
    const before = imageUrl !== undefined ? await currentPhoto("pets", id) : undefined;
    const row = await run(supabase.from("pets").update({ ...pet, ...(imageUrl !== undefined && { image_url: imageUrl }) }).eq("id", id).select().single());
    if (contact !== undefined) await run(supabase.from("pet_contacts").upsert({ pet_id: row.id, contact }));
    if (before && before !== row.image_url) await removeUnusedPhoto(before);
    return row;
  },
  delete: async (id) => {
    const row = await run(supabase.from("pets").delete().eq("id", id).select().single());
    await removeUnusedPhoto(row.image_url);
    return row;
  },
};
