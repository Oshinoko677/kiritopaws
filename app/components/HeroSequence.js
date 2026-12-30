"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function HeroSequence({ children }) {
  const hero = useRef(null);

  useEffect(() => {
    const section = hero.current;
    const copy = section.querySelector(".home-hero-copy");
    const header = section.closest(".store-main")?.querySelector(".store-header");

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 961px) and (min-height: 780px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.to(copy, {
        y: -36,
        opacity: 0.7,
        ease: "none",
        scrollTrigger: {
          trigger: section.parentElement,
          start: () => `top ${header?.offsetHeight ?? 76}px`,
          end: () => "+=" + Math.round(section.offsetHeight * 0.55),
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => media.revert();
  }, []);

  function showFocusedLink(event) {
    if (!event.target.matches(":focus-visible")) return;
    const foreground = event.currentTarget.nextElementSibling;
    if (foreground.getBoundingClientRect().top <= event.target.getBoundingClientRect().bottom) {
      event.currentTarget.parentElement.scrollIntoView({ block: "start" });
    }
  }

  return (
    <section ref={hero} className="home-hero" aria-labelledby="home-title" onFocus={showFocusedLink}>
      {children}
    </section>
  );
}
