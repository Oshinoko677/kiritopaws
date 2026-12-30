"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

// Fades content up once, when it first scrolls into view.
// Content already on screen shows at once, so changing page never looks blurry.
export default function Reveal({ children, className, perItem = false }) {
  const container = useRef(null);

  useLayoutEffect(() => {
    const element = container.current;
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = (perItem ? Array.from(element.children) : [element]).filter(
        (target) => target.getBoundingClientRect().top > window.innerHeight
      );
      if (!targets.length) return;

      gsap.set(targets, { y: 24, opacity: 0 });
      const observer = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
        if (!visible.length) return;
        visible.forEach((target) => observer.unobserve(target));
        gsap.to(visible, {
          y: 0,
          opacity: 1,
          duration: 0.5,
          ease: "power3.out",
          stagger: 0.06,
          clearProps: "transform,opacity",
        });
      });
      targets.forEach((target) => observer.observe(target));

      return () => {
        observer.disconnect();
        gsap.killTweensOf(targets);
        gsap.set(targets, { clearProps: "transform,opacity" });
      };
    });

    return () => media.revert();
  }, [perItem]);

  return <div ref={container} className={className}>{children}</div>;
}
