"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import Lenis from "lenis";

const MAX_PULL = 110; // how far the page can stretch past its end, in pixels
const NEAR_END = 40;

// Makes wheel and trackpad scrolling glide, and stretch at either end like an iPhone.
// Touch screens already do this themselves, so they keep their own scrolling.
// Elements marked data-pull stretch. Pass a ref when something other than the page scrolls.
export default function SmoothScroll({ wrapper }) {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = wrapper?.current;
    const root = box || document;
    const target = box || window;
    const lenis = new Lenis({
      ...(box && { wrapper: box, content: box.firstElementChild }),
      autoRaf: true,
      allowNestedScroll: true, // menus and pop-ups scroll on their own
      stopInertiaOnNavigate: true,
      virtualScroll: () => !document.querySelector("dialog[open], [aria-modal='true']"),
    });

    const pull = { y: 0 };
    let wanted = 0;
    let idle;
    function draw() {
      const value = Math.abs(pull.y) < 0.1 ? "" : `0 ${pull.y.toFixed(2)}px`;
      root.querySelectorAll("[data-pull]").forEach((element) => { element.style.translate = value; });
    }
    function letGo() {
      wanted = 0;
      gsap.to(pull, { y: 0, duration: 0.8, ease: "elastic.out(1, 0.85)", overwrite: true, onUpdate: draw, onComplete: draw });
    }

    function stretch(event) {
      // Lenis handles the event first. If it left it alone, something else is scrolling.
      if (!event.defaultPrevented || !event.deltaY || event.ctrlKey) return;
      const down = event.deltaY > 0;
      const end = down ? lenis.limit : 0;
      if (lenis.targetScroll !== end || Math.abs(lenis.animatedScroll - end) > NEAR_END) {
        if (wanted) letGo();
        return;
      }
      // Trackpads keep sending tiny movements after the fingers lift
      if (Math.abs(event.deltaY) < 4 && !event.deltaMode) return;
      const pixels = event.deltaMode ? event.deltaY * 30 : event.deltaY;
      const slack = 1 - Math.min(Math.abs(wanted) / MAX_PULL, 1); // harder to pull the further it goes
      wanted = gsap.utils.clamp(-MAX_PULL, MAX_PULL, wanted - pixels * 0.45 * slack);
      gsap.to(pull, { y: wanted, duration: 0.22, ease: "power2.out", overwrite: true, onUpdate: draw });
      clearTimeout(idle);
      idle = setTimeout(letGo, 110);
    }
    target.addEventListener("wheel", stretch, { passive: true });

    return () => {
      target.removeEventListener("wheel", stretch);
      clearTimeout(idle);
      gsap.killTweensOf(pull);
      pull.y = 0;
      draw();
      lenis.destroy();
    };
  }, [pathname, wrapper]);

  return null;
}
