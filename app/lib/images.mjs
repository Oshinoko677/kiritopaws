export const PHOTO_BUCKET = "photos";
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // the bucket's limit
export const MAX_SOURCE_BYTES = 25 * 1024 * 1024; // before resizing
export const MAX_EDGE = 1600;

const publicPrefix = (base) => `${String(base).replace(/\/+$/, "")}/storage/v1/object/public/${PHOTO_BUCKET}/`;

// Size that fits inside max x max, keeping the shape. Never enlarges.
export function fitWithin(width, height, max = MAX_EDGE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

// Path inside our bucket, or null when the URL is not one of our uploads
export function storagePath(url, base) {
  const prefix = publicPrefix(base);
  if (!url || !base || !url.startsWith(prefix)) return null;
  try {
    return decodeURIComponent(url.slice(prefix.length).split(/[?#]/)[0]) || null;
  } catch {
    return null;
  }
}

// Saved values like "images/dog-food.jpg" need a leading slash for next/image
export function imageSrc(src) {
  const value = String(src || "").trim();
  if (!value) return "";
  return /^(https?:|data:|\/)/i.test(value) ? value : "/" + value;
}

// Only our own files go through the Next.js optimizer. People can paste any
// image address, and allowing every host would turn the site into an open proxy.
export function canOptimize(src, base) {
  if (/\.gif($|\?)/i.test(src)) return false; // keep animations
  if (src.startsWith("/")) return !src.startsWith("//") && !src.includes("?");
  // The optimizer refuses local addresses, such as a local Supabase
  if (/^https?:\/\/(localhost|127\.|\[::1\])/i.test(src)) return false;
  return storagePath(src, base) !== null && !src.includes("?");
}
