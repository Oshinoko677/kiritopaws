"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useApp } from "../providers";
import { DogPeeking } from "./PetDrawings";

// Pops up from behind the cart link when something is added
export default function CartDog() {
  const { cartAdds } = useApp();
  const seen = useRef(cartAdds);
  const frame = useRef(null);

  useEffect(() => {
    if (seen.current === cartAdds) return;
    seen.current = cartAdds;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dog = frame.current.firstElementChild;
    gsap.killTweensOf(dog);
    gsap.timeline()
      .set(frame.current, { visibility: "visible" })
      .fromTo(dog, { yPercent: 105 }, { yPercent: 0, duration: 0.4, ease: "back.out(1.8)" })
      .to(dog.querySelector('[data-part="head"]'), { rotation: 8, transformOrigin: "50% 90%", duration: 0.16, repeat: 3, yoyo: true })
      .to(dog, { yPercent: 105, duration: 0.25, ease: "power2.in" }, "+=0.5")
      .set(frame.current, { visibility: "hidden" });
  }, [cartAdds]);

  return <span ref={frame} className="cart-dog" aria-hidden="true"><DogPeeking className="block w-full" /></span>;
}
