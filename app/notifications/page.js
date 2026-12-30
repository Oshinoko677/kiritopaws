"use client";
import Link from "../components/StoreLink";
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

  if (!authReady) return <main className="p-6 text-black">Loading...</main>;
  if (!user) {
    return (
      <main className="max-w-md mx-auto mt-10 bg-white p-6 rounded-2xl text-black">
        Please <Link href="/login" className="text-purple-700 underline">login</Link> to see your notifications.
      </main>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-4 mt-4">
      <h1 className="text-2xl font-bold text-black">Notifications</h1>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      {!error && items === null && <p className="mt-4 text-gray-500">Loading...</p>}
      {items?.length === 0 && <p className="mt-4 text-gray-500">Nothing yet.</p>}
      <ul className="mt-4 space-y-2">
        {(items || []).map((n) => (
          <li key={n.id}>
            <Link href={n.link || "/"} className={"block rounded-2xl p-4 text-black " + (n.read ? "bg-white" : "bg-purple-100")}>
              <p className={n.read ? "" : "font-semibold"}>{n.message}</p>
              <p className="mt-1 text-xs text-gray-500">{new Date(n.created_at).toLocaleString()}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
