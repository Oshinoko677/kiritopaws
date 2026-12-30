"use client";

import Link from "./StoreLink";

export default function FaqLink(props) {
  function openFaq(event) {
    const panel = document.getElementById("faq");
    if (!panel?.showPopover) return;
    event.preventDefault();
    if (!panel.matches(":popover-open")) panel.showPopover();
  }

  return <Link {...props} href="/#faq" onNavigate={openFaq} />;
}
