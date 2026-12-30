"use client";

import { Suspense } from "react";
import Link from "./StoreLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CirclePlus, ClipboardList, HeartHandshake, House, LogOut, PawPrint, Settings, UserRound, X } from "lucide-react";
import { CatSleeping } from "./PetDrawings";
import CategorySidebar from "./CategorySidebar";
import { useApp } from "../providers";
import { logout } from "../lib/auth";
import { isActiveTab } from "../lib/nav.mjs";

function ShopCategories({ onNavigate }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isShop = pathname === "/products";
  const keep = isShop ? ["q", "sort", "stock"].flatMap((name) => (searchParams.get(name) ? [[name, searchParams.get(name)]] : [])) : [];

  return (
    <CategorySidebar
      activeCategory={isShop ? searchParams.get("category")?.trim() || "" : undefined}
      keep={keep}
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
      <div className="side-account">
        <p>Log in to order, adopt and track requests.</p>
        <Link href="/login" onNavigate={onNavigate} className="store-button side-login" aria-current={pathname === "/login" ? "page" : undefined}>
          <UserRound size={17} aria-hidden="true" /> Log in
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
  if (user.role === "Customer") links.push({ href: "/my-adoption-requests", label: "My requests", Icon: HeartHandshake });
  if (user.role === "Admin") links.push({ href: "/admin", label: "Admin dashboard", Icon: Settings });

  function signOut() {
    logout();
    refreshUser();
    refreshCart();
    onNavigate?.();
    router.push("/");
  }

  return (
    <div className="side-account">
      <div className="side-profile">
        <span className="side-avatar" aria-hidden="true">{initials}</span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          {user.email && <p className="side-email truncate" title={user.email}>{user.email}</p>}
        </div>
      </div>
      <nav aria-label="Account" className="side-group">
        {links.map(({ href, label, Icon }) => (
          <Link key={href} href={href} onNavigate={onNavigate} className="side-link" aria-current={isActiveTab(pathname, href) ? "page" : undefined}>
            <Icon size={18} aria-hidden="true" /> {label}
          </Link>
        ))}
        <button type="button" onClick={signOut} className="side-link">
          <LogOut size={18} aria-hidden="true" /> Log out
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
      <nav className="side-group" aria-label="Adoption">
        <h2>Adoption</h2>
        <Link href="/adopt/new" onNavigate={onClose} className="side-link side-phone-only" aria-current={pathname === "/adopt/new" ? "page" : undefined}>
          <CirclePlus size={19} strokeWidth={1.8} aria-hidden="true" /> Post a pet
        </Link>
        <Link href="/pets-found-home" onNavigate={onClose} className="side-link" aria-current={pathname === "/pets-found-home" ? "page" : undefined}>
          <House size={19} strokeWidth={1.8} aria-hidden="true" /> Found a home
        </Link>
      </nav>
      <div className="side-bottom">
        <CatSleeping className="side-cat" />
        <SidebarAccount onNavigate={onClose} />
      </div>
    </div>
  );
}
