"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { useStoreNavigation } from "./StoreNavigation";

// Keep in step with the matching selector in globals.css
const INTERACTIVE = "[data-motion], button, .store-button, .store-nav a, .side-link, .store-chip";
const VARIABLES = ["--interaction-shadow", "--interaction-lift", "--interaction-scale"];

function interactionTarget(node) {
  const element = node instanceof Element ? node.closest(INTERACTIVE) : null;
  return element?.matches(":disabled, [aria-disabled='true']") ? null : element;
}

const cardAt = (node) => (node instanceof Element ? node.closest("[data-motion='card']") : null);

function clearInteraction(element) {
  gsap.killTweensOf(element, VARIABLES.join(","));
  VARIABLES.forEach((name) => element.style.removeProperty(name));
}

export default function StoreMotion({ children }) {
  const { content } = useStoreNavigation();

  useEffect(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const listeners = new AbortController();
      const touched = new Set();
      let hovered = null;
      let pressed = null;

      const isCard = (element) => element.dataset.motion === "card";

      function forget(element) {
        if (element === hovered || element === pressed?.element) return;
        clearInteraction(element);
        touched.delete(element);
      }

      function hover(next) {
        const previous = hovered;
        if (previous === next) return;
        hovered = next;
        for (const element of [previous, next]) {
          if (!element) continue;
          const active = element === next;
          touched.add(element);
          gsap.killTweensOf(element, "--interaction-shadow,--interaction-lift");
          gsap.fromTo(element, {
            "--interaction-shadow": Number(element.style.getPropertyValue("--interaction-shadow")) || 0,
            "--interaction-lift": element.style.getPropertyValue("--interaction-lift") || "0px",
          }, {
            "--interaction-shadow": active ? 0.14 : 0,
            "--interaction-lift": active ? "-4px" : "0px",
            duration: 0.28,
            ease: "power2.out",
          });
        }
      }

      function press(element, pointerId) {
        touched.add(element);
        gsap.killTweensOf(element, "--interaction-scale");
        const from = Number(element.style.getPropertyValue("--interaction-scale")) || 1;
        const tween = gsap.fromTo(element, { "--interaction-scale": from }, {
          "--interaction-scale": isCard(element) ? 0.98 : 0.94,
          duration: 0.1,
          ease: "power2.out",
        });
        pressed = { element, pointerId, tween };
      }

      function release(event) {
        if (!pressed || (event.type !== "blur" && pressed.pointerId !== event.pointerId)) return;
        const { element, tween } = pressed;
        pressed = null;
        const spring = () => gsap.to(element, {
          "--interaction-scale": 1,
          duration: 0.35,
          ease: "back.out(2.5)",
          onComplete: () => forget(element),
        });
        // A quick tap still finishes the press, so the click is always visible
        if (tween.progress() < 1) tween.eventCallback("onComplete", spring);
        else spring();
      }

      const options = { signal: listeners.signal, passive: true };
      document.addEventListener("pointerover", (event) => {
        if (event.pointerType === "mouse") hover(cardAt(event.target));
      }, options);
      document.addEventListener("pointerout", (event) => {
        if (event.pointerType === "mouse") hover(cardAt(event.relatedTarget));
      }, options);
      document.addEventListener("pointerdown", (event) => {
        const element = interactionTarget(event.target);
        if (event.button === 0 && !pressed && element) press(element, event.pointerId);
      }, options);
      window.addEventListener("pointerup", release, options);
      window.addEventListener("pointercancel", release, options);
      window.addEventListener("blur", release, options);

      return () => {
        listeners.abort();
        touched.forEach(clearInteraction);
      };
    });

    return () => media.revert();
  }, []);

  return (
    <div ref={content} className="store-route flex-1 pb-12">
      {children}
    </div>
  );
}
