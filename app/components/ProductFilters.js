"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { PRODUCT_SORTS } from "../lib/constants";
import Link from "./StoreLink";
import { useAnnouncePage } from "../lib/pendingPage";

// sortHrefs holds the address for each sort option
export default function ProductFilters({ total, sort, sortHrefs, inStock, stockHref }) {
  const router = useRouter();
  const [pending, startChange] = useTransition();
  useAnnouncePage("/products", pending);

  function changeSort(event) {
    const href = sortHrefs[event.target.value];
    startChange(() => router.push(href));
  }

  return (
    <div className="store-filters">
      <p>{total} {total === 1 ? "product" : "products"}</p>
      <Link href={stockHref} className="store-chip" aria-current={inStock ? "true" : undefined}>
        {inStock && <Check size={15} aria-hidden="true" />} In stock
      </Link>
      <label>
        <span>Sort by</span>
        <select key={sort} defaultValue={sort} onChange={changeSort} className="store-input">
          {PRODUCT_SORTS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </div>
  );
}
