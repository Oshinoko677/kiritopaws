"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import Header from "./Header";
import StoreMotion from "./StoreMotion";
import FaqSection from "./FaqSection";
import PageLoading from "./PageLoading";
import { usePendingPage } from "../lib/pendingPage";
import SmoothScroll from "./SmoothScroll";
import StoreFooter from "./StoreFooter";
import StoreSidebar from "./StoreSidebar";
import StoreTabs from "./StoreTabs";

export default function StoreFrame({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const loadingPage = usePendingPage();
  const drawer = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function closeSidebar() {
    const dialog = drawer.current;
    if (!dialog?.open) return;
    setSidebarOpen(false);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.killTweensOf(dialog);
      dialog.close();
      return;
    }

    gsap.to(dialog, {
      xPercent: -100,
      "--drawer-shade": 0,
      duration: 0.2,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => dialog.close(),
    });
  }

  function openSidebar() {
    const dialog = drawer.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setSidebarOpen(true);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(dialog, { xPercent: -100, "--drawer-shade": 0 }, {
        xPercent: 0,
        "--drawer-shade": 0.4,
        duration: 0.28,
        ease: "power2.out",
      });
    }
  }

  useEffect(() => {
    const dialog = drawer.current;
    if (!dialog) return;

    const desktop = window.matchMedia("(min-width: 961px)");
    function closeOnDesktop(event) {
      if (!event.matches || !dialog.open) return;
      gsap.killTweensOf(dialog);
      dialog.close();
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      gsap.killTweensOf(dialog);
    };
  }, [isAdmin]);

  return (
    <div className={isAdmin ? "store-frame store-frame-admin" : "store-frame"}>
      {!isAdmin && (
        <aside className="store-sidebar" aria-label="Shopping and account">
          <StoreSidebar />
        </aside>
      )}
      {!isAdmin && <SmoothScroll />}
      <div className="store-main">
        {!isAdmin && <Header onOpenSidebar={openSidebar} sidebarOpen={sidebarOpen} />}
        <StoreMotion><PageLoading>{children}</PageLoading></StoreMotion>
        {pathname === "/" && !loadingPage && (
          <>
            <StoreFooter />
            <FaqSection />
          </>
        )}
      </div>
      {!isAdmin && <StoreTabs />}
      {!isAdmin && (
        <dialog
          id="store-drawer"
          ref={drawer}
          className="store-drawer"
          aria-label="Shopping and account"
          onCancel={(event) => {
            event.preventDefault();
            closeSidebar();
          }}
          onClose={(event) => {
            gsap.set(event.currentTarget, { clearProps: "transform" });
            event.currentTarget.style.removeProperty("--drawer-shade");
            setSidebarOpen(false);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeSidebar();
          }}
        >
          <StoreSidebar onClose={closeSidebar} />
        </dialog>
      )}
    </div>
  );
}
