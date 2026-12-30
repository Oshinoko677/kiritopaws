"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { useStoreNavigation } from "./StoreNavigation";

function interactionTarget(node) {
  if (!(node instanceof Element) || node.closest(":disabled, [aria-disabled='true']")) return null;
  return node.closest("[data-motion]");
}

function clearInteraction(element) {
  element.style.removeProperty("--interaction-shadow");
  element.style.removeProperty("--interaction-scale");
}

export default function StoreMotion({ children }) {
  const pathname = usePathname();
  const { content } = useStoreNavigation();

  useEffect(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const listeners = new AbortController();
      const tweens = new Map();
      let hovered = null;
      let pressed = null;

      function update(element) {
        if (!element) return;
        const isHovered = hovered === element;
        const isPressed = pressed?.element === element;
        const isCard = element.dataset.motion === "card";
        const currentScale = element.style.getPropertyValue("--interaction-scale");

        tweens.get(element)?.kill();
        tweens.delete(element);
        if (!isCard && !isPressed && !currentScale) return;
        if (isPressed && !currentScale) element.style.setProperty("--interaction-scale", "1");

        tweens.set(element, gsap.to(element, {
          ...(isCard && { "--interaction-shadow": isHovered && !isPressed ? 0.08 : 0 }),
          ...((isPressed || currentScale) && { "--interaction-scale": isPressed ? 0.975 : 1 }),
          duration: isPressed ? 0.11 : 0.24,
          ease: "power2.out",
          onComplete() {
            tweens.delete(element);
            if (!isHovered) element.style.removeProperty("--interaction-shadow");
            if (!isPressed) element.style.removeProperty("--interaction-scale");
          },
        }));
      }

      function setHovered(next) {
        const previous = hovered;
        if (previous === next) return;
        hovered = next;
        update(previous);
        update(next);
      }

      function release(event) {
        if (!pressed || (event.type !== "blur" && pressed.pointerId !== event.pointerId)) return;
        const { element } = pressed;
        pressed = null;
        update(element);
      }

      const options = { signal: listeners.signal, passive: true };
      document.addEventListener("pointerover", (event) => {
        if (event.pointerType === "mouse") setHovered(interactionTarget(event.target));
      }, options);
      document.addEventListener("pointerout", (event) => {
        if (event.pointerType === "mouse") setHovered(interactionTarget(event.relatedTarget));
      }, options);
      document.addEventListener("pointerdown", (event) => {
        const element = interactionTarget(event.target);
        if (event.button !== 0 || pressed || !element) return;
        pressed = { element, pointerId: event.pointerId };
        update(element);
      }, options);
      window.addEventListener("pointerup", release, options);
      window.addEventListener("pointercancel", release, options);
      window.addEventListener("blur", release, options);

      return () => {
        listeners.abort();
        for (const [element, tween] of tweens) {
          tween.kill();
          clearInteraction(element);
        }
        if (hovered) clearInteraction(hovered);
        if (pressed) clearInteraction(pressed.element);
      };
    });

    return () => media.revert();
  }, [pathname]);

  return (
    <div ref={content} className="store-route flex-1 pb-12">
      {children}
    </div>
  );
}
