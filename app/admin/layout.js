"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PawPrint,
  Store,
  HeartHandshake,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { logout as apiLogout } from "../lib/auth";
import { useApp } from "../providers";
import NotificationBell from "../components/NotificationBell";
import SmoothScroll from "../components/SmoothScroll";
import ThemeToggle from "../components/ThemeToggle";

const navigationSections = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "E-Commerce",
    items: [
      { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
      { label: "Products", href: "/admin/products", icon: Package },
    ],
  },
  {
    label: "Pet Adoption",
    items: [
      { label: "Pet Management", href: "/admin/pets", icon: PawPrint },
      { label: "Adoption Requests", href: "/admin/adoption-requests", icon: HeartHandshake },
    ],
  },
  {
    label: "User Management",
    items: [{ label: "Users", href: "/admin/users", icon: Users }],
  },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, refreshUser } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const page = useRef(null);
  const [profileOpen, setProfileOpen] = useState(false);

  function handleLogout() {
    apiLogout();
    refreshUser();
    router.push("/");
  }

  const allNavigation = navigationSections.flatMap((section) => section.items);
  const current =
    allNavigation.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname?.startsWith(item.href)
    ) || allNavigation[0];

  const sidebar = (
    <aside className="flex h-full w-72 flex-col bg-slate-950 text-white xl:w-64">
      <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-700">
          <PawPrint size={22} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">KiritoPaws</p>
          <p className="text-xs text-slate-400">Administration</p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="ml-auto rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {navigationSections.map((section) => (
          <section key={section.label} className="mb-6">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              {section.label}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-purple-700 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.label}</span>
                    {active && <span className="ml-auto h-2 w-2 rounded-full bg-white" />}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <Link
          href="/"
          className="mb-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <Store size={19} strokeWidth={1.8} />
          <span>View site</span>
        </Link>
        <p className="text-xs text-slate-500">KiritoPaws admin workspace</p>
      </div>
    </aside>
  );

  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden bg-slate-50 text-slate-900">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform lg:static lg:z-auto lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebar}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-slate-500">
                <Link href="/admin" className="hover:text-purple-700">Admin</Link>
                {pathname !== "/admin" && (
                  <>
                    <span>/</span>
                    <span className="truncate text-slate-700">{current.label}</span>
                  </>
                )}
              </nav>
              <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">{current.label}</h1>
            </div>
          </div>

          <div className="ml-auto">
            <ThemeToggle />
            <NotificationBell />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 hover:bg-slate-50"
              aria-expanded={profileOpen}
              aria-haspopup="menu"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-800">
                {(user?.ownerName || "A").charAt(0).toUpperCase()}
              </span>
              <span className="hidden text-left md:block">
                <span className="block text-sm font-semibold">{user?.ownerName || "Administrator"}</span>
                <span className="block text-xs text-slate-500">Administrator</span>
              </span>
              <ChevronDown size={16} className="hidden text-slate-500 sm:block" />
            </button>

            {profileOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
              >
                <div className="border-b border-slate-100 p-4">
                  <p className="font-semibold text-slate-900">{user?.ownerName || "Administrator"}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{user?.email || "Admin account"}</p>
                  <p className="mt-2 inline-flex rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-800">
                    Administrator
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>

        <SmoothScroll wrapper={page} />
        <main ref={page} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8"><div data-pull>{children}</div></main>
      </div>
    </div>
  );
}
