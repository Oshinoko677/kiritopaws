"use client";

import Link from "./StoreLink";

export default function FaqLink({ onNavigate, ...props }) {
  function openFaq(event) {
    const panel = document.getElementById("faq");
    const drawer = document.getElementById("store-drawer");
    onNavigate?.();

    if (!panel?.showPopover) return;
    event.preventDefault();

    function show() {
      if (!panel.matches(":popover-open")) panel.showPopover();
    }

    if (drawer?.open) drawer.addEventListener("close", show, { once: true });
    else show();
  }

  return <Link {...props} href="/#faq" onNavigate={openFaq} />;
}
