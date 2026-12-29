"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "../providers";
import NotificationBell from "./NotificationBell";
import { logout as apiLogout } from "../lib/auth";
import { isActiveTab } from "../lib/nav.mjs";

export default function Header() {
  const { user, cartCount, refreshUser } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");

  if (pathname?.startsWith("/admin")) return null;

  function search(e) {
    e.preventDefault();
    router.push("/products?q=" + encodeURIComponent(q.trim()));
  }

  function logout() {
    apiLogout();
    refreshUser();
    router.push("/");
  }

  const tabs = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/products" },
    { label: "Adopt", href: "/adopt" },
    { label: "Post a Pet", href: "/adopt/new" },
  ];
  if (user) {
    tabs.push({ label: "My Pets", href: "/my-pets" });
    tabs.push({ label: "My Orders", href: "/orders" });
  }
  if (user?.role === "Customer") {
    tabs.push({ label: "My Adoption Requests", href: "/my-adoption-requests" });
  }
  if (user?.role === "Admin") {
    tabs.push({ label: "Admin Dashboard", href: "/admin" });
  }

  const name = user && user.ownerName;

  return (
    <header className="bg-white shadow-sm sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
        <Link href="/" className="text-xl md:text-2xl font-extrabold text-purple-700">
          KiritoPaws 🐾
        </Link>
        <form onSubmit={search} className="order-last md:order-none w-full md:w-auto md:flex-1">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pet food, toys, beds..."
            className="w-full bg-purple-50 border border-purple-200 rounded-full px-4 py-2 text-black outline-none focus:border-purple-400"
          />
        </form>
        <div className="ml-auto md:ml-0 flex items-center gap-2">
          <NotificationBell />
          <Link href="/cart" className="relative bg-purple-100 text-purple-900 rounded-full px-3 py-2 text-sm">
            🛒 Cart
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-purple-700 text-white text-xs rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
          {user ? (
            <button onClick={logout} className="bg-purple-700 text-white px-4 py-2 rounded-full text-sm">
              Logout{name ? " (" + name + ")" : ""}
            </button>
          ) : (
            <Link href="/login" className="bg-purple-700 text-white px-4 py-2 rounded-full text-sm">
              Login
            </Link>
          )}
        </div>
      </div>
      <nav className="bg-purple-100">
        <div className="max-w-6xl mx-auto px-2 flex gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const active = isActiveTab(pathname, t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={
                  "px-4 py-2.5 text-sm rounded-t-2xl whitespace-nowrap " +
                  (active ? "bg-purple-700 text-white font-semibold" : "text-purple-900 hover:bg-purple-200")
                }
              >
                {t.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}