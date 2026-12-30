"use client";
import Image from "next/image";
import { useState } from "react";
import { canOptimize, imageSrc } from "../lib/images.mjs";

// className sets the size of the box. sizes tells next/image how wide it gets.
export default function SafeImage({ src, alt, className = "", emoji, emojiClass = "text-5xl", fit, sizes = "(max-width: 640px) 50vw, 300px", eager }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const url = imageSrc(src);

  if (!url || failedSrc === url) {
    return (
      <div className={`${className} flex items-center justify-center bg-purple-100 ${emojiClass}`}>
        {emoji || "🐾"}
      </div>
    );
  }

  const contain = fit === "contain";
  return (
    <div className={`${className} relative overflow-hidden ${contain ? "store-photo" : ""}`}>
      <Image
        src={url}
        alt={alt || ""}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        unoptimized={!canOptimize(url, process.env.NEXT_PUBLIC_SUPABASE_URL)}
        className={contain ? "object-contain p-3" : "object-cover"}
        onError={() => setFailedSrc(url)}
      />
    </div>
  );
}
