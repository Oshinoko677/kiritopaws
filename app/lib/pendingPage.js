import { useLayoutEffect, useSyncExternalStore } from "react";

// The address being opened, while it is still loading
let pending = null;
const listeners = new Set();
function set(value) {
  pending = value;
  // CSS swaps the page and its skeleton from this, so the new page is measurable as soon as it arrives
  document.documentElement.toggleAttribute("data-page-loading", value !== null);
  listeners.forEach((listener) => listener());
}
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const usePendingPage = () => useSyncExternalStore(subscribe, () => pending, () => null);

// Pages that are ready open at once. The short wait stops their skeleton from flashing.
export function useAnnouncePage(href, loading) {
  useLayoutEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => set(href), 80);
    return () => {
      clearTimeout(timer);
      set(null);
    };
  }, [href, loading]);
}
