import Link from "./StoreLink";
import { Bird, Bone, Cat, ChevronRight, Dog, Fish, ShoppingBag } from "lucide-react";
import { CATEGORIES } from "../lib/constants";

const categoryIcons = { Dogs: Dog, Cats: Cat, Fish, Birds: Bird, Accessories: Bone };

export default function CategorySidebar({ activeCategory, query, onNavigate }) {
  const links = [{ label: "All products", category: "", Icon: ShoppingBag }, ...CATEGORIES.map((category) => ({
    label: category,
    category,
    Icon: categoryIcons[category],
  }))];

  const categoryLinks = links.map(({ label, category, Icon }) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (query) params.set("q", query);
    const href = "/products" + (params.size ? "?" + params : "");
    const current = activeCategory?.toLowerCase() === category.toLowerCase();

    return (
      <Link key={label} href={href} onNavigate={onNavigate} data-motion="control" className="category-link" aria-current={current ? "page" : undefined}>
        <span className="category-icon"><Icon size={18} strokeWidth={1.65} aria-hidden="true" /></span>
        {label}
        <ChevronRight size={14} className="category-chevron" aria-hidden="true" />
      </Link>
    );
  });

  return (
    <section className="sidebar-categories">
      <h2>Shop by pet</h2>
      <nav className="category-list" aria-label="Product categories">{categoryLinks}</nav>
    </section>
  );
}
