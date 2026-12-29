import { supabase, run } from "./supabase";

const toRequest = (r) => ({
  id: r.id, petId: r.pet_id, message: r.message, status: r.status, createdAt: r.created_at,
  applicantName: r.applicant_name, applicantEmail: r.applicant_email,
  petName: r.pets?.name, petLocation: r.pets?.location, petImageUrl: r.pets?.image_url, ownerName: r.pets?.owner_name,
});
const select = () => supabase.from("adoption_requests").select("*, pets(*)").order("created_at", { ascending: false });

export const createAdoptionRequest = ({ petId, message }) =>
  run(supabase.rpc("request_adoption", { p_pet: Number(petId), p_message: message }));

export async function getMyAdoptionRequests() {
  const { data } = await supabase.auth.getUser();
  return (await run(select().eq("user_id", data.user?.id))).map(toRequest);
}

export async function getAllAdoptionRequests() {
  return (await run(select())).map(toRequest);
}

export async function updateAdoptionRequestStatus(id, status) {
  await run(supabase.rpc("set_adoption_status", { p_id: id, p_status: status }));
  return toRequest(await run(supabase.from("adoption_requests").select("*, pets(*)").eq("id", id).single()));
}
