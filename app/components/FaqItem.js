"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { gsap } from "gsap";

export default function FaqItem({ question, children }) {
  const details = useRef(null);
  const answer = useRef(null);
  const expanding = useRef(null);

  useEffect(() => {
    const panel = answer.current;
    return () => { gsap.killTweensOf(panel); };
  }, []);

  function toggle(event) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();

    const item = details.current;
    const panel = answer.current;
    const open = expanding.current === null ? !item.open : !expanding.current;
    expanding.current = open;
    item.toggleAttribute("data-closing", !open);

    gsap.killTweensOf(panel);
    if (!item.open) {
      item.open = true;
      gsap.set(panel, { height: 0, opacity: 0 });
    }

    gsap.to(panel, {
      height: open ? "auto" : 0,
      opacity: open ? 1 : 0,
      duration: open ? 0.28 : 0.2,
      ease: open ? "power2.out" : "power2.inOut",
      onComplete() {
        item.open = open;
        item.removeAttribute("data-closing");
        expanding.current = null;
        gsap.set(panel, { clearProps: "height,opacity" });
      },
    });
  }

  return (
    <details className="faq-item" ref={details}>
      <summary onClick={toggle}>{question}<ChevronDown size={19} aria-hidden="true" /></summary>
      <div ref={answer} className="faq-answer"><div>{children}</div></div>
    </details>
  );
}
