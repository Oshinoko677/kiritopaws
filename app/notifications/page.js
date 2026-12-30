"use client";
import Skeleton from "../components/Skeleton";
import Link from "../components/StoreLink";
import Reveal from "../components/Reveal";
import StoreMessage from "../components/StoreMessage";
import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchNotifications, markRead } from "../lib/notifications";
import { useApp } from "../providers";

export default function Notifications() {
  const { user, authReady, refreshUnread } = useApp();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchNotifications()
      .then(async (data) => {
        if (!active) return;
        setItems(data);
        const unread = data.filter((n) => !n.read).map((n) => n.id);
        if (unread.length) {
          await markRead(unread);
          refreshUnread();
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [user, refreshUnread]);

  if (!authReady) return <main className="store-shell store-directory store-narrow"><Skeleton kind="list" /></main>;
  if (!user) {
    return (
      <StoreMessage Icon={Bell} title="Log in to see your notifications" actions={<Link href="/login" className="store-button">Log in</Link>} />
    );
  }

  return (
    <main className="store-shell store-directory store-narrow">
      <h1 className="store-page-title">Notifications</h1>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      {!error && items === null && <Skeleton kind="list" />}
      {items?.length === 0 && <p className="mt-4 text-gray-500">Nothing yet.</p>}
      {items?.length > 0 && <Reveal className="mt-6 space-y-3" perItem>
        {items.map((n) => (
          <div key={n.id}>
            <Link href={n.link || "/"} className={"store-card block p-4" + (n.read ? "" : " bg-purple-100!")}>
              <p className={n.read ? "" : "font-semibold"}>{n.message}</p>
              <p className="mt-1 text-xs text-gray-500">{new Date(n.created_at).toLocaleString()}</p>
            </Link>
          </div>
        ))}
      </Reveal>}
    </main>
  );
}
