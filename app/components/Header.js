"use client";

import { useTransition } from "react";
import Link from "./StoreLink";
import { CirclePlus, Heart, House, Menu, PawPrint, Search, ShoppingBag, ShoppingCart } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "../providers";
import CartDog from "./CartDog";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "./ThemeToggle";
import { useAnnouncePage } from "../lib/pendingPage";
import { isActiveTab } from "../lib/nav.mjs";

const links = [
  { label: "Home", href: "/", Icon: House },
  { label: "Shop", href: "/products", Icon: ShoppingBag },
  { label: "Adopt", href: "/adopt", Icon: Heart },
  { label: "Post a pet", href: "/adopt/new", Icon: CirclePlus },
];

export default function Header({ onOpenSidebar, sidebarOpen }) {
  const { cartCount } = useApp();
  const router = useRouter();
  const [searching, startSearch] = useTransition();
  useAnnouncePage("/products", searching);
  const pathname = usePathname();

  function search(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q").trim();
    const href = query ? "/products?q=" + encodeURIComponent(query) : "/products";
    startSearch(() => router.push(href));
  }

  return (
    <header className="store-header">
      <div className="store-shell store-header-inner">
        <div className="store-mobile-brand">
          <button
            type="button"
            className="store-icon-button"
            aria-label="Open shopping and account sidebar"
            aria-haspopup="dialog"
            aria-controls="store-drawer"
            aria-expanded={sidebarOpen}
            onClick={onOpenSidebar}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <Link href="/" className="store-brand">
            <PawPrint size={19} aria-hidden="true" /> KiritoPaws
          </Link>
        </div>
        <nav className="store-nav" aria-label="Main navigation">
          {links.map(({ label, href, Icon }) => (
            <Link key={href} href={href} prefetch aria-current={isActiveTab(pathname, href) ? "page" : undefined}>
              <Icon size={16} aria-hidden="true" /> {label}
            </Link>
          ))}
        </nav>
        <form onSubmit={search} role="search" aria-label="Search products" className="store-search">
          <input type="search" name="q" placeholder="Search products" aria-label="Search products" />
          <button aria-label="Submit search" type="submit"><Search size={17} aria-hidden="true" /></button>
        </form>
        <div className="store-header-actions">
          <ThemeToggle />
          <NotificationBell />
          <Link
            href="/cart"
            data-motion="control"
            className="store-icon-button store-cart-link relative"
            aria-label={`Cart, ${cartCount} items`}
            aria-current={pathname === "/cart" ? "page" : undefined}
          >
            <CartDog />
            <ShoppingCart size={19} aria-hidden="true" />
            <span className="store-cart-label">Cart</span>
            {cartCount > 0 && <span key={cartCount} className="store-count">{cartCount}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
