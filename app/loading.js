"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function Loading() {
  const grid = useRef(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(grid.current, { opacity: 0.55, duration: 0.28, ease: "power2.out" });
    });

    return () => media.revert();
  }, []);

  return (
    <main className="store-shell store-directory" role="status" data-route-loading>
      <span className="sr-only">Loading...</span>
      <div ref={grid} className="store-grid" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-60 rounded-2xl bg-purple-100" />
        ))}
      </div>
    </main>
  );
}
