"use client";

import { useEffect } from "react";

// Browsers show a link's address in the corner while the mouse is over it, and
// have no setting to stop that. So the address is taken off during a mouse hover
// and put back for any click, key press or focus, which keeps links working.
export default function HideLinkPreview() {
  useEffect(() => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal, capture: true, passive: true };
    let link = null;
    let href = null;

    function restore() {
      // React may have set a newer address in the meantime
      if (link && href !== null && !link.hasAttribute("href")) link.setAttribute("href", href);
      href = null;
    }

    function hide() {
      if (!link?.isConnected || link === document.activeElement || !link.hasAttribute("href")) return;
      href = link.getAttribute("href");
      link.removeAttribute("href");
    }

    function over(event) {
      if (event.pointerType !== "mouse") return;
      const next = event.target instanceof Element ? event.target.closest("a") : null;
      if (next === link) return;
      restore();
      link = next;
      hide();
    }

    function leave() {
      restore();
      link = null;
    }

    document.addEventListener("pointerover", over, options);
    document.documentElement.addEventListener("pointerleave", (event) => {
      if (event.target === document.documentElement) leave();
    }, options);
    document.addEventListener("pointerdown", restore, options);
    document.addEventListener("keydown", restore, options);
    window.addEventListener("blur", restore, options);

    return () => {
      listeners.abort();
      leave();
    };
  }, []);

  return null;
}
