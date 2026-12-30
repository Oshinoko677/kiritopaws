import Link from "./StoreLink";
import { Star } from "lucide-react";
import SafeImage from "./SafeImage";
import { discountPercent } from "../lib/pricing.mjs";

export default function ProductCard({ product }) {
  const price = Number(product.price);
  const oldPrice = Number(product.old_price || 0);
  const discount = discountPercent(price, oldPrice);

  return (
    <Link
      href={"/products/" + product.id}
      data-motion="card" className="store-card block"
    >
      <SafeImage src={product.image_url} alt={product.name} className="store-card-image" fit="contain" />
      <div className="p-3 sm:p-4">
        <h3 className="text-sm sm:text-base font-semibold line-clamp-2">{product.name}</h3>
        <p className="mt-1 text-base font-semibold text-purple-700">Rs. {price}</p>
        {discount > 0 && (
          <p className="text-xs text-gray-500">
            <span className="line-through">Rs. {oldPrice}</span> -{discount}%
          </p>
        )}
        <p className="flex items-center gap-1 text-xs text-gray-600 mt-2">
          <Star size={12} aria-hidden="true" /> {product.rating} ({product.sold} sold)
        </p>
      </div>
    </Link>
  );
}