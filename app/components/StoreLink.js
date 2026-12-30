"use client";

import Link from "next/link";
import { useStoreNavigation } from "./StoreNavigation";

export default function StoreLink({ href, onNavigate, replace, scroll, ...props }) {
  const navigation = useStoreNavigation();

  function handleNavigate(event) {
    let canceled = false;
    onNavigate?.({
      preventDefault() {
        canceled = true;
        event.preventDefault();
      },
    });
    if (!canceled && navigation?.navigate(href, { replace, scroll })) event.preventDefault();
  }

  return <Link {...props} href={href} replace={replace} scroll={scroll} onNavigate={handleNavigate} />;
}
