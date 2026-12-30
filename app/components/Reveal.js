"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function Reveal({ children, className, perItem = false }) {
  const container = useRef(null);

  useEffect(() => {
    const element = container.current;
    const targets = perItem ? Array.from(element.children) : [element];
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const positions = targets.map((target) => ({ target, top: target.getBoundingClientRect().top }));
      let previousTop;
      let column = 0;

      for (const { target, top } of positions) {
        if (top < window.innerHeight * 0.65) continue;
        column = previousTop !== undefined && Math.abs(top - previousTop) < 2 ? column + 1 : 0;
        previousTop = top;
        const offset = Math.min(column, 3) * 4;

        gsap.fromTo(target, { y: 28, opacity: 0.52 }, {
          y: 0,
          opacity: 1,
          ease: "power1.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: target,
            start: `clamp(top ${96 - offset}%)`,
            end: `clamp(top ${64 - offset}%)`,
            scrub: 0.35,
            once: true,
          },
        });
      }
    });

    return () => media.revert();
  }, [perItem]);

  return <div ref={container} className={className}>{children}</div>;
}
