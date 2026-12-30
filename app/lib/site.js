// The public address, used for link previews and the sitemap
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? "https://" + vercel : "http://localhost:3000");

// Title, description and preview image for one page
export function pageMetadata(title, description, image) {
  const text = String(description || "").replace(/\s+/g, " ").trim().slice(0, 160) || undefined;
  return {
    title,
    description: text,
    openGraph: { title, description: text, siteName: "KiritoPaws", type: "website", images: image ? [image] : undefined },
  };
}
