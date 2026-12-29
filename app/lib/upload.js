import { supabase } from "./supabase";

export async function uploadPhoto(file) {
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose a photo under 5 MB.");
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Please log in.");
  const ext = file.type.split("/")[1];
  const path = `${data.user.id}/${crypto.randomUUID()}.${ext}`;
  const bucket = supabase.storage.from("photos");
  const { error } = await bucket.upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return bucket.getPublicUrl(path).data.publicUrl;
}
