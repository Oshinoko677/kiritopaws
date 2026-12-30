"use client";

import { createContext, Suspense, useCallback, useContext, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { gsap } from "gsap";

const NavigationContext = createContext(null);

function NavigationCommit({ onCommit }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const previous = useRef(null);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = { pathname, query };
    if (from && (from.pathname !== pathname || from.query !== query)) {
      onCommit(from.pathname !== pathname);
    }
  }, [onCommit, pathname, query]);

  return null;
}

export function useStoreNavigation() {
  return useContext(NavigationContext);
}

export default function StoreNavigation({ children }) {
  const router = useRouter();
  const content = useRef(null);
  const restore = useRef(null);
  const loadingObserver = useRef(null);

  function clearPending() {
    restore.current?.kill();
    restore.current = null;
    loadingObserver.current?.disconnect();
    loadingObserver.current = null;
  }

  const onCommit = useCallback((changedPage) => {
    clearPending();
    const element = content.current;
    if (!element) return;
    gsap.killTweensOf(element, "opacity,y");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(element, { clearProps: "opacity,transform" });
      return;
    }

    const loading = () => element.querySelector("[data-route-loading]");
    function enter() {
      const currentOpacity = Number(gsap.getProperty(element, "opacity"));
      gsap.fromTo(element, { opacity: Math.min(currentOpacity, changedPage ? 0.2 : 0.5), y: changedPage ? 14 : 0 }, {
        opacity: 1,
        y: 0,
        duration: changedPage ? 0.45 : 0.3,
        ease: "power3.out",
        clearProps: "opacity,transform",
        overwrite: "auto",
      });
    }

    if (!loading()) {
      enter();
      return;
    }

    gsap.to(element, { opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "opacity" });
    loadingObserver.current = new MutationObserver(() => {
      if (loading()) return;
      loadingObserver.current?.disconnect();
      loadingObserver.current = null;
      enter();
    });
    loadingObserver.current.observe(element, { childList: true, subtree: true });
  }, []);

  useLayoutEffect(() => {
    const element = content.current;
    return () => {
      clearPending();
      if (element) gsap.killTweensOf(element, "opacity,y");
    };
  }, []);

  function navigate(href, options = {}) {
    if (typeof href !== "string" || !content.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }

    const current = new URL(window.location.href);
    const target = new URL(href, current);
    if (target.origin !== current.origin || (target.pathname === current.pathname && target.search === current.search)) {
      return false;
    }

    clearPending();
    const element = content.current;
    gsap.to(element, {
      opacity: 0.2,
      duration: 0.14,
      ease: "power2.inOut",
      overwrite: "auto",
      onComplete() {
        const destination = target.pathname + target.search + target.hash;
        if (options.replace) router.replace(destination, { scroll: options.scroll });
        else router.push(destination, { scroll: options.scroll });

        // Restore the current page if navigation is delayed or superseded.
        restore.current = gsap.delayedCall(0.45, () => {
          gsap.to(element, { opacity: 1, duration: 0.25, clearProps: "opacity", overwrite: "auto" });
        });
      },
    });
    return true;
  }

  return (
    <NavigationContext.Provider value={{ content, navigate }}>
      {children}
      <Suspense fallback={null}><NavigationCommit onCommit={onCommit} /></Suspense>
    </NavigationContext.Provider>
  );
}
