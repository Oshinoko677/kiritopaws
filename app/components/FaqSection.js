"use client";

import { useEffect, useRef } from "react";
import { CircleHelp, X } from "lucide-react";
import { gsap } from "gsap";
import FaqItem from "./FaqItem";
import Link from "./StoreLink";

export default function FaqSection() {
  const panel = useRef(null);

  useEffect(() => {
    const element = panel.current;
    function openFromHash() {
      if (location.hash === "#faq" && !element.matches(":popover-open")) {
        element.showPopover();
      }
    }

    function animate(event) {
      gsap.killTweensOf(element);
      if (event.newState !== "open" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(element, { y: 10, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.24,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }

    element.addEventListener("toggle", animate);
    window.addEventListener("hashchange", openFromHash);
    openFromHash();

    return () => {
      gsap.killTweensOf(element);
      element.removeEventListener("toggle", animate);
      window.removeEventListener("hashchange", openFromHash);
    };
  }, []);

  return (
    <>
      <button type="button" className="store-button faq-launcher" popoverTarget="faq" aria-haspopup="dialog" data-motion="control">
        <CircleHelp size={18} aria-hidden="true" /> FAQ
      </button>
      <section ref={panel} id="faq" className="faq-popover" popover="auto" role="dialog" aria-labelledby="faq-title">
        <div className="faq-popover-heading">
          <h2 id="faq-title">Frequently asked questions</h2>
          <button type="button" className="store-icon-button" popoverTarget="faq" popoverTargetAction="hide" aria-label="Close FAQ">
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="faq-list">
          <FaqItem question="How do I request to adopt a pet?">
            <p>Choose a pet on the <Link href="/adopt">Adopt page</Link>, then select “Adopt / Express Interest.” Sign in and send a message about yourself and the home you can offer.</p>
          </FaqItem>
          <FaqItem question="Where can I check my adoption request?">
            <p>Open <Link href="/my-adoption-requests">My adoption requests</Link> from your profile in the sidebar. Once your request is approved, you can see the owner’s contact details.</p>
          </FaqItem>
          <FaqItem question="How can I list a pet for adoption?">
            <p>Sign in and select <Link href="/adopt/new">Post a pet</Link>. Add the pet’s details, a photo, and your contact information. Manage the listing from <Link href="/my-pets">My pets</Link>.</p>
          </FaqItem>
          <FaqItem question="What does “found a home” mean?">
            <p>These pets are marked as adopted on KiritoPaws. You can see them on the <Link href="/pets-found-home">Pets who found a home</Link> page.</p>
          </FaqItem>
          <FaqItem question="How do I pay for my order?">
            <p>KiritoPaws uses cash on delivery. After placing an order, you can check its status under <Link href="/orders">My orders</Link>.</p>
          </FaqItem>
        </div>
      </section>
    </>
  );
}
