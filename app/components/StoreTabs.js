"use client";

import { usePathname } from "next/navigation";
import { Heart, House, ShoppingBag, ShoppingCart } from "lucide-react";
import CartDog from "./CartDog";
import NavCat from "./NavCat";
import Link from "./StoreLink";
import { isActiveTab } from "../lib/nav.mjs";
import { useApp } from "../providers";

const tabs = [
  { label: "Home", href: "/", Icon: House },
  { label: "Shop", href: "/products", Icon: ShoppingBag },
  { label: "Adopt", href: "/adopt", Icon: Heart },
  { label: "Cart", href: "/cart", Icon: ShoppingCart },
];

// Bottom bar on phones, in place of the header links
export default function StoreTabs() {
  const { cartCount } = useApp();
  const pathname = usePathname();

  return (
    <nav className="store-tabs" aria-label="Main navigation">
      {tabs.map(({ label, href, Icon }) => (
        <Link
          key={href}
          href={href}
          data-motion="control"
          aria-label={href === "/cart" ? `Cart, ${cartCount} items` : undefined}
          aria-current={isActiveTab(pathname, href) ? "page" : undefined}
        >
          {href === "/cart" && <CartDog />}
          <span className="store-tab-icon">
            <Icon size={21} aria-hidden="true" />
            {href === "/cart" && cartCount > 0 && <span key={cartCount} className="store-count">{cartCount}</span>}
          </span>
          {label}
        </Link>
      ))}
      <NavCat />
    </nav>
  );
}
