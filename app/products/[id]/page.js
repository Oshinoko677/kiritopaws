import Link from "../../components/StoreLink";
import { cache } from "react";
import { imageSrc } from "../../lib/images.mjs";
import { pageMetadata } from "../../lib/site";
import { notFound } from "next/navigation";
import AddToCart from "../../components/AddToCart";
import ProductCard from "../../components/ProductCard";
import Reveal from "../../components/Reveal";
import SafeImage from "../../components/SafeImage";
import { discountPercent, rupees } from "../../lib/pricing.mjs";
import { fetchProductById, fetchRelatedProducts } from "../../lib/products";

export const dynamic = "force-dynamic";

// The page and its metadata share one lookup
const getProduct = cache(fetchProductById);

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id).catch(() => null);
  return product ? pageMetadata(product.name, product.description, imageSrc(product.image_url)) : {};
}

export default async function ProductDetail({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) notFound();

  const related = await fetchRelatedProducts(product);

  const price = Number(product.price);
  const oldPrice = Number(product.old_price || 0);
  const discount = discountPercent(price, oldPrice);

  return (
    <main className="store-shell store-directory">
      <Link href="/products" className="store-text-link store-back">← Back to shop</Link>
      <div className="store-panel p-4 md:p-6 grid md:grid-cols-2 gap-6">
        <SafeImage src={product.image_url} alt={product.name} className="w-full h-72 md:h-96 rounded-2xl" fit="contain" sizes="(max-width: 768px) 100vw, 480px" eager />
        <div>
          <p className="text-sm text-gray-500">{product.category}</p>
          <h1 className="store-page-title mt-1">{product.name}</h1>
          <p className="text-sm text-gray-500 mt-1">★ {product.rating} · {product.sold} sold</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-3xl font-bold text-purple-700">{rupees(price)}</span>
            {discount > 0 && (
              <>
                <s className="text-gray-600">{rupees(oldPrice)}</s>
                <span className="store-sale-badge">-{discount}%</span>
              </>
            )}
          </p>
          <p className="mt-4 text-gray-700">{product.description}</p>
          <p className="mt-3 text-sm text-gray-500">
            <b className={product.stock > 0 ? "store-in-stock" : "text-red-700"}>{product.stock > 0 ? "In stock" : "Out of stock"}</b> · Cash on delivery
          </p>
          {product.stock > 0 && <AddToCart product={product} />}
        </div>
      </div>

      {related.length > 0 && (
        <>
          <div className="section-heading mt-10"><h2>You may also like</h2></div>
          <Reveal className="store-grid" perItem>
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Reveal>
        </>
      )}
    </main>
  );
}