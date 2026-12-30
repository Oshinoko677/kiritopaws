"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { CatSitting } from "./PetDrawings";

function findSeat(cat) {
  const tab = cat.parentElement.querySelector('[aria-current="page"]');
  return tab?.offsetWidth ? tab.offsetLeft + (tab.offsetWidth - cat.offsetWidth) / 2 : null;
}

// Sits on the current tab of the nav it is placed in, and hops when the tab changes
export default function NavCat() {
  const pathname = usePathname();
  const cat = useRef(null);
  const position = useRef(null);

  const sit = useCallback(() => {
    const x = findSeat(cat.current);
    position.current = x;
    gsap.killTweensOf([cat.current, cat.current.firstElementChild]);
    gsap.set(cat.current.firstElementChild, { clearProps: "transform" });
    gsap.set(cat.current, { x: x ?? 0, y: 0, autoAlpha: x === null ? 0 : 1 });
  }, []);

  useLayoutEffect(() => {
    const from = position.current;
    const x = findSeat(cat.current);
    if (from !== null && x === from) return;
    if (from === null || x === null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sit();
      return;
    }

    position.current = x;
    const drawing = cat.current.firstElementChild;
    gsap.killTweensOf([cat.current, drawing]);
    gsap.timeline()
      .to(drawing, { scaleY: 0.8, transformOrigin: "50% 74%", duration: 0.1 })
      .to(cat.current, { x, duration: 0.42, ease: "power1.inOut" })
      .to(cat.current, { y: -10, duration: 0.21, ease: "power2.out", repeat: 1, yoyo: true }, "<")
      .to(drawing, { scaleY: 1.08, rotation: x > from ? 10 : -10, duration: 0.21 }, "<")
      .to(drawing, { scaleY: 0.82, rotation: 0, duration: 0.1 })
      .to(drawing, { scaleY: 1, duration: 0.35, ease: "back.out(3)", clearProps: "transform" })
      .fromTo(drawing.querySelector('[data-part="tail"]'), { rotation: 0 }, { rotation: 14, transformOrigin: "0% 0%", duration: 0.2, repeat: 3, yoyo: true }, "<");
  }, [pathname, sit]);

  // Tabs move when the window, or the font, changes size
  useEffect(() => {
    const element = cat.current;
    let width = element.parentElement.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (element.parentElement.offsetWidth === width) return;
      width = element.parentElement.offsetWidth;
      sit();
    });
    observer.observe(element.parentElement);
    return () => {
      observer.disconnect();
      gsap.killTweensOf([element, element.firstElementChild]);
    };
  }, [sit]);

  return <span ref={cat} className="nav-cat" aria-hidden="true"><CatSitting className="block w-full overflow-visible" /></span>;
}
