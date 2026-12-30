import { supabase } from "./supabase";
import { MAX_SOURCE_BYTES, MAX_UPLOAD_BYTES, PHOTO_BUCKET, fitWithin } from "./images.mjs";

const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.82));

// Shrinks a photo in the browser before it is sent
async function resize(file) {
  if (file.type === "image/gif") return file; // drawing it would drop the animation
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }
  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0, width, height);
  let blob = await toBlob(canvas, "image/webp");
  // Browsers that cannot write WebP hand back a PNG instead
  if (blob?.type !== "image/webp") {
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#fff"; // JPEG has no transparency
    context.fillRect(0, 0, width, height);
    blob = await toBlob(canvas, "image/jpeg");
  }
  bitmap.close();
  return blob && blob.size < file.size ? blob : file;
}

export async function uploadPhoto(file) {
  if (file.size > MAX_SOURCE_BYTES) throw new Error("Choose a photo under 25 MB.");
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Please log in.");
  const photo = await resize(file);
  if (photo.size > MAX_UPLOAD_BYTES) throw new Error("This photo is still over 5 MB. Choose a smaller one.");
  const ext = photo.type.split("/")[1];
  const path = `${data.user.id}/${crypto.randomUUID()}.${ext}`;
  const bucket = supabase.storage.from(PHOTO_BUCKET);
  const { error } = await bucket.upload(path, photo, { contentType: photo.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return bucket.getPublicUrl(path).data.publicUrl;
}
