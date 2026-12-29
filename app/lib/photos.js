import { supabase, run } from "./supabase";
import { PHOTO_BUCKET, storagePath } from "./images.mjs";

// Call after a photo was replaced or its listing removed.
// A failure only leaves an unused file behind, so it never fails the save.
export async function removeUnusedPhoto(url) {
  const path = storagePath(url, process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (!path) return; // an outside link, not our file
  try {
    for (const table of ["products", "pets"]) {
      const rows = await run(supabase.from(table).select("id").eq("image_url", url).limit(1));
      if (rows.length) return;
    }
    const { error } = await supabase.storage.from(PHOTO_BUCKET).remove([path]);
    if (error) throw error;
  } catch (error) {
    console.warn("Could not remove the old photo:", error.message);
  }
}

export async function currentPhoto(table, id) {
  const row = await run(supabase.from(table).select("image_url").eq("id", id).maybeSingle());
  return row?.image_url;
}
