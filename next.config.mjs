import { PHOTO_BUCKET } from "./app/lib/images.mjs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false, // hides the round "N" badge that next dev draws over the page
  reactCompiler: true,
  images: {
    // Uploaded photos in this project's Supabase storage
    remotePatterns: supabaseUrl
      ? [new URL(`/storage/v1/object/public/${PHOTO_BUCKET}/**`, supabaseUrl)]
      : [],
  },
};

export default nextConfig;
