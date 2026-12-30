import Image from "next/image";
import Link from "./components/StoreLink";
import { ArrowRight, ArrowUpRight, Heart, Package } from "lucide-react";
import HeroSequence from "./components/HeroSequence";
import PetHeading from "./components/PetHeading";
import ProductCard from "./components/ProductCard";
import PetCard from "./components/PetCard";
import RehomeCard from "./components/RehomeCard";
import Reveal from "./components/Reveal";
import { fetchPopularProducts, fetchProductsWithOldPrice } from "./lib/products";
import { flashSale } from "./lib/pricing.mjs";
import { petsApi } from "./lib/pets";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, sale, pets] = await Promise.all([
    fetchPopularProducts(4).catch(() => null),
    fetchProductsWithOldPrice().then((products) => flashSale(products, 4)).catch(() => []),
    petsApi.search({ size: 4 }).then((result) => result.pets).catch(() => null),
  ]);

  return (
    <main className="home-page">
      <HeroSequence>
        <div className="home-hero-copy">
          <h1 id="home-title"><span>Good things</span> <span>for good pets.</span></h1>
          <p>Shop pet essentials or help a pet find a home.</p>
          <div className="home-hero-actions">
            <Link href="/products" data-motion="control" className="store-button">Shop essentials <ArrowRight size={17} /></Link>
            <Link href="/adopt" data-motion="control" className="store-button store-button-outline"><Heart size={17} /> Adopt a pet</Link>
          </div>
        </div>
        <div className="home-hero-image">
          <Image src="/pet-hero.webp" alt="A golden retriever and a tabby cat sitting together" fill preload sizes="(max-width: 760px) 100vw, 50vw" />
        </div>
      </HeroSequence>

      <div className="home-content">
        <div className="store-shell">
          {sale.length > 0 && (
            <section className="home-popular" aria-labelledby="flash-sale">
              <Reveal className="section-heading">
                <PetHeading id="flash-sale" scene="cat">Flash sale</PetHeading>
                <Link href="/products" data-motion="control" className="store-text-link">Shop all <ArrowUpRight size={16} /></Link>
              </Reveal>
              <Reveal className="store-grid" perItem>
                {sale.map((product) => <ProductCard key={product.id} product={product} />)}
              </Reveal>
            </section>
          )}

          <section className="home-popular" aria-labelledby="popular-products">
            <Reveal className="section-heading">
              <PetHeading id="popular-products" scene="dog">Popular picks</PetHeading>
              <Link href="/products" data-motion="control" className="store-text-link">Shop all <ArrowUpRight size={16} /></Link>
            </Reveal>
            {products?.length ? (
              <Reveal className="store-grid" perItem>
                {products.map((product) => <ProductCard key={product.id} product={product} />)}
              </Reveal>
            ) : (
              <Reveal className="store-empty">
                <Package size={22} />
                <p>{products ? "No products yet." : "Products couldn’t be loaded. Please try again in a moment."}</p>
              </Reveal>
            )}
          </section>

          <Reveal className="home-adoption">
            <section aria-labelledby="home-adoption">
              <div className="section-heading">
                <PetHeading id="home-adoption" scene="all">Pets looking for a home</PetHeading>
                <Link href="/adopt" data-motion="control" className="store-text-link">Meet the pets <ArrowUpRight size={16} /></Link>
              </div>
              {pets?.length ? (
                <div className={"store-grid" + (pets.length < 3 ? " store-grid-roomy" : "")}>
                  {pets.map((pet) => <PetCard key={pet.id} pet={pet} />)}
                  {pets.length < 4 && <RehomeCard />}
                </div>
              ) : (
                <div className="store-empty">
                  <Heart size={22} />
                  {pets ? <p>No pets posted yet. <Link href="/adopt/new" className="underline">Post a pet</Link>.</p> :
                    <p>Pets couldn’t be loaded. Please try again in a moment.</p>}
                </div>
              )}
            </section>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
