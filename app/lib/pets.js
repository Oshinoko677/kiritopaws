import { supabase, run } from "./supabase";

const toPet = (p) => ({ ...p, imageUrl: p.image_url, ownerName: p.owner_name, ownerId: p.owner_id });
const list = async (q) => (await run(q.order("created_at", { ascending: false }))).map(toPet);

export const petsApi = {
  getAll: (adopted = false, type = "") => {
    let q = supabase.from("pets").select("*");
    if (adopted !== null) q = q.eq("adopted", adopted);
    if (type) q = q.eq("type", type);
    return list(q);
  },
  getById: async (id) => {
    if (!/^\d+$/.test(String(id))) return null;
    const pet = await run(supabase.from("pets").select("*").eq("id", id).maybeSingle());
    if (!pet) return null;
    // contact is only readable when logged in
    const { data } = await supabase.from("pet_contacts").select("contact").eq("pet_id", id).maybeSingle();
    return { ...toPet(pet), contact: data?.contact };
  },
  getMyPets: async () => {
    const { data } = await supabase.auth.getUser();
    return list(supabase.from("pets").select("*").eq("owner_id", data.user?.id));
  },
  create: ({ imageUrl, contact, ...pet }) =>
    run(supabase.rpc("create_pet", { p_pet: { ...pet, image_url: imageUrl }, p_contact: contact })),
  update: async (id, { imageUrl, contact, ...pet }) => {
    const row = await run(supabase.from("pets").update({ ...pet, ...(imageUrl !== undefined && { image_url: imageUrl }) }).eq("id", id).select().single());
    if (contact !== undefined) await run(supabase.from("pet_contacts").upsert({ pet_id: row.id, contact }));
    return row;
  },
  delete: (id) => run(supabase.from("pets").delete().eq("id", id).select().single()),
};
