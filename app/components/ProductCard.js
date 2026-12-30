import Link from "./StoreLink";
import { Star } from "lucide-react";
import QuickAdd from "./QuickAdd";
import SafeImage from "./SafeImage";
import { discountPercent, rupees } from "../lib/pricing.mjs";

export default function ProductCard({ product }) {
  const discount = discountPercent(product.price, product.old_price);

  return (
    <div data-motion="card" className="store-card flex flex-col">
      <Link href={"/products/" + product.id} className="relative block flex-1">
        <SafeImage src={product.image_url} alt={product.name} className="store-card-image" fit="contain" />
        {discount > 0 && <span className="store-sale-badge absolute left-3 top-3">-{discount}%</span>}
        <div className="p-3 sm:p-4">
          <h3 className="text-sm sm:text-base font-semibold line-clamp-2">{product.name}</h3>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="font-bold text-purple-700">{rupees(product.price)}</span>
            {discount > 0 && <s className="text-xs text-gray-600">{rupees(product.old_price)}</s>}
          </p>
          <p className="mt-2 flex items-center gap-1 text-xs text-gray-600">
            <Star size={13} className="store-star" aria-hidden="true" /> {product.rating} ({product.sold} sold)
          </p>
        </div>
      </Link>
      <QuickAdd product={{ id: product.id, name: product.name, stock: product.stock }} />
    </div>
  );
}
