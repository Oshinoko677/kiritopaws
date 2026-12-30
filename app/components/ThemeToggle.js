"use client";

import { Moon, Sun } from "lucide-react";

function toggle() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  const apply = () => { root.dataset.theme = next; };

  if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.startViewTransition(apply);
  } else {
    apply();
  }
  try { localStorage.setItem("kiritopaws_theme", next); } catch { /* private mode: lasts until reload */ }
}

// CSS picks the icon, so the button is right before React starts
export default function ThemeToggle() {
  return (
    <button type="button" onClick={toggle} className="store-icon-button" aria-label="Switch between light and dark mode">
      <Moon size={20} className="theme-moon" aria-hidden="true" />
      <Sun size={20} className="theme-sun" aria-hidden="true" />
    </button>
  );
}
