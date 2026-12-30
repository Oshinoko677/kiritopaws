import Link from "./StoreLink";
import { Bird, Bone, Cat, Dog, Fish, LayoutGrid } from "lucide-react";
import { CATEGORIES } from "../lib/constants";

const categoryIcons = { Dogs: Dog, Cats: Cat, Fish, Birds: Bird, Accessories: Bone };
const links = [
  { label: "All products", category: "", Icon: LayoutGrid },
  ...CATEGORIES.map((category) => ({ label: category, category, Icon: categoryIcons[category] })),
];

// keep holds the search, sort and stock choices to carry over
export default function CategorySidebar({ activeCategory, keep, onNavigate }) {
  return (
    <nav className="side-group" aria-label="Product categories">
      <h2>Shop by pet</h2>
      {links.map(({ label, category, Icon }) => {
        const params = new URLSearchParams(keep);
        if (category) params.set("category", category);
        const current = activeCategory?.toLowerCase() === category.toLowerCase();
        return (
          <Link key={label} href={"/products" + (params.size ? "?" + params : "")} onNavigate={onNavigate} className="side-link" aria-current={current ? "page" : undefined}>
            <Icon size={19} strokeWidth={1.8} aria-hidden="true" /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
