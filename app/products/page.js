import Link from "next/link";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import { CATEGORIES } from "../lib/constants";
import { PAGE_SIZE, parsePage } from "../lib/paging.mjs";
import { searchProducts } from "../lib/products";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop",
  description: "Food, toys and care for dogs, cats, fish and birds.",
};

export default async function Products({ searchParams }) {
  const sp = await searchParams;
  const category = String(sp.category || "").trim();
  const q = String(sp.q || "").trim();
  const page = parsePage(sp.page);

  const { products, total } = await searchProducts({ q, category, page });

  const hrefFor = (to) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (q) params.set("q", q);
    if (to > 1) params.set("page", to);
    return "/products" + (params.size ? "?" + params : "");
  };

  const chip = "rounded-full px-4 py-1.5 text-sm whitespace-nowrap ";

  return (
    <main className="max-w-6xl mx-auto px-4 mt-4">
      <h1 className="text-2xl font-bold text-black">
        {q ? 'Results for "' + q + '"' : category ? category : "All products"}
      </h1>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        <Link
          href="/products"
          className={chip + (!category ? "bg-purple-700 text-white" : "bg-white text-purple-900")}
        >
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={"/products?category=" + encodeURIComponent(c)}
            className={chip + (category.toLowerCase() === c.toLowerCase() ? "bg-purple-700 text-white" : "bg-white text-purple-900")}
          >
            {c}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <p className="mt-6 text-gray-500">Nothing found. Try another search or category.</p>
      ) : (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
      <Pagination page={page} total={total} size={PAGE_SIZE} hrefFor={hrefFor} />
    </main>
  );
}