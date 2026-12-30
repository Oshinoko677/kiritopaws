"use client";
import Link from "next/link";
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
    <Link href="/notifications" aria-label={`Notifications, ${unread} unread`} className="relative inline-flex bg-purple-100 text-purple-900 rounded-full p-2">
      <Bell size={20} />
      {unread > 0 && (
        <span className="absolute -top-1 -right-1 bg-purple-700 text-white text-xs rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}
