"use client";

import Link, { useLinkStatus } from "next/link";
import { useAnnouncePage } from "../lib/pendingPage";

function Announce({ href }) {
  useAnnouncePage(href, useLinkStatus().pending);
  return null;
}

export default function StoreLink({ children, ...props }) {
  return <Link {...props}>{children}<Announce href={props.href} /></Link>;
}
