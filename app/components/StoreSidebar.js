"use client";

import { Suspense } from "react";
import Link from "./StoreLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CircleHelp, ClipboardList, Heart, HeartHandshake, LogOut, PawPrint, Settings, UserRound, X } from "lucide-react";
import CategorySidebar from "./CategorySidebar";
import FaqLink from "./FaqLink";
import { useApp } from "../providers";
import { logout } from "../lib/auth";
import { isActiveTab } from "../lib/nav.mjs";

function ShopCategories({ onNavigate }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isShop = pathname === "/products";

  return (
    <CategorySidebar
      activeCategory={isShop ? searchParams.get("category")?.trim() || "" : undefined}
      query={isShop ? searchParams.get("q")?.trim() : undefined}
      onNavigate={onNavigate}
    />
  );
}

function SidebarAccount({ onNavigate }) {
  const { user, authReady, refreshUser, refreshCart } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  if (!authReady) return null;
  if (!user) {
    return (
      <div className="sidebar-account">
        <Link href="/login" onNavigate={onNavigate} className="sidebar-account-link" aria-current={pathname === "/login" ? "page" : undefined}>
          <span className="category-icon"><UserRound size={19} aria-hidden="true" /></span>
          Log in
        </Link>
      </div>
    );
  }

  const name = user.ownerName?.trim() || "My account";
  const initials = name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase();
  const links = [
    { href: "/my-pets", label: "My pets", Icon: PawPrint },
    { href: "/orders", label: "My orders", Icon: ClipboardList },
  ];
  if (user.role === "Customer") links.push({ href: "/my-adoption-requests", label: "My adoption requests", Icon: HeartHandshake });
  if (user.role === "Admin") links.push({ href: "/admin", label: "Admin dashboard", Icon: Settings });

  function signOut() {
    logout();
    refreshUser();
    refreshCart();
    onNavigate?.();
    router.push("/");
  }

  return (
    <div className="sidebar-account">
      <div className="sidebar-profile">
        <span className="sidebar-avatar" aria-hidden="true">{initials}</span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          {user.email && <p className="sidebar-profile-email truncate" title={user.email}>{user.email}</p>}
        </div>
      </div>
      <nav aria-label="Account" className="category-list">
        {links.map(({ href, label, Icon }) => (
          <Link key={href} href={href} onNavigate={onNavigate} className="sidebar-account-link" aria-current={isActiveTab(pathname, href) ? "page" : undefined}>
            <Icon size={16} aria-hidden="true" /> {label}
          </Link>
        ))}
        <button type="button" onClick={signOut} className="sidebar-account-link">
          <LogOut size={16} aria-hidden="true" /> Log out
        </button>
      </nav>
    </div>
  );
}

export default function StoreSidebar({ onClose }) {
  const pathname = usePathname();

  return (
    <div className="store-sidebar-inner">
      <div className="store-sidebar-top">
        <Link href="/" className="store-brand" onNavigate={onClose}>
          <span className="store-brand-icon"><PawPrint size={21} aria-hidden="true" /></span> KiritoPaws
        </Link>
        {onClose && (
          <button type="button" className="store-icon-button" aria-label="Close sidebar" onClick={onClose}>
            <X size={21} aria-hidden="true" />
          </button>
        )}
      </div>
      <Suspense fallback={<CategorySidebar onNavigate={onClose} />}>
        <ShopCategories onNavigate={onClose} />
      </Suspense>
      <nav className="category-list sidebar-utility" aria-label="Help and adoption stories">
        <Link href="/pets-found-home" onNavigate={onClose} className="sidebar-account-link" aria-current={pathname === "/pets-found-home" ? "page" : undefined}>
          <Heart size={16} aria-hidden="true" /> Pets who found a home
        </Link>
        <FaqLink onNavigate={onClose} className="sidebar-account-link">
          <CircleHelp size={16} aria-hidden="true" /> FAQ
        </FaqLink>
      </nav>
      <SidebarAccount onNavigate={onClose} />
    </div>
  );
}
