import ProductCard from "../components/ProductCard";
import Reveal from "../components/Reveal";
import ProductFilters from "../components/ProductFilters";
import Pagination from "../components/Pagination";
import { PAGE_SIZE, parsePage } from "../lib/paging.mjs";
import { PRODUCT_SORTS } from "../lib/constants";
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
  const sort = PRODUCT_SORTS.some(({ value }) => value === sp.sort) ? sp.sort : "";
  const inStock = sp.stock === "1";
  const page = parsePage(sp.page);

  const { products, total } = await searchProducts({ q, category, sort, inStock, page });

  const hrefFor = (to, next = {}) => {
    const values = { sort, inStock, ...next };
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (q) params.set("q", q);
    if (values.sort) params.set("sort", values.sort);
    if (values.inStock) params.set("stock", "1");
    if (to > 1) params.set("page", to);
    return "/products" + (params.size ? "?" + params : "");
  };

  return (
    <main className="store-shell store-directory">
      <section aria-labelledby="shop-title">
        <h1 id="shop-title" className="store-page-title">
          {q ? 'Results for "' + q + '"' : category ? category : "Shop pet supplies"}
        </h1>
        <ProductFilters
          total={total}
          sort={sort}
          sortHrefs={Object.fromEntries(PRODUCT_SORTS.map(({ value }) => [value, hrefFor(1, { sort: value })]))}
          inStock={inStock}
          stockHref={hrefFor(1, { inStock: !inStock })}
        />
        {products.length === 0 ? (
          <p className="mt-6 text-gray-500">Nothing found. Try another search or category.</p>
        ) : (
          <Reveal key={hrefFor(page)} className="store-grid mt-6" perItem>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Reveal>
        )}
        <Pagination page={page} total={total} size={PAGE_SIZE} hrefFor={hrefFor} />
      </section>
    </main>
  );
}
