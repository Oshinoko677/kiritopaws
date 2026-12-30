"use client";
import Link from "./StoreLink";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Bell } from "lucide-react";
import { useApp } from "../providers";

export default function NotificationBell() {
  const { user, unread, refreshUnread } = useApp();
  const pathname = usePathname();

  // Check on every page change, and once a minute while the tab stays open
  useEffect(() => {
    if (!user) return;
    refreshUnread();
    const timer = setInterval(refreshUnread, 60000);
    return () => clearInterval(timer);
  }, [user, pathname, refreshUnread]);

  if (!user) return null;
  return (
    <Link href="/notifications" aria-label={`Notifications, ${unread} unread`} aria-current={pathname === "/notifications" ? "page" : undefined} data-motion="control" className="store-icon-button relative">
      <Bell size={20} />
      {unread > 0 && (
        <span key={unread} className="store-count">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}
