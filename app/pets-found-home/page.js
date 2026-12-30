import { redirect } from "next/navigation";
import AdoptionImpact from "../components/AdoptionImpact";
import Link from "../components/StoreLink";
import Pagination from "../components/Pagination";
import PetCard from "../components/PetCard";
import Reveal from "../components/Reveal";
import { PAGE_SIZE, parsePage } from "../lib/paging.mjs";
import { petsApi } from "../lib/pets";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pets who found a home" };

export default async function PetsFoundHome({ searchParams }) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const result = await petsApi.search({ adopted: true, page }).catch(() => null);
  if (page > 1 && result?.total === 0) redirect("/pets-found-home");

  return (
    <main>
      <AdoptionImpact total={result?.total ?? null} story />
      <section className="store-shell store-directory" aria-labelledby="adopted-pets">
        <div className="section-heading">
          <h2 id="adopted-pets">Adopted pets</h2>
        </div>
        {result?.pets.length ? (
          <Reveal key={page} className={"store-grid" + (result.total < 4 ? " store-grid-roomy" : "")} perItem>
            {result.pets.map((pet) => <PetCard key={pet.id} pet={pet} />)}
          </Reveal>
        ) : (
          <div className="store-empty">
            {result?.total ? "There are no pets on this page." : result ? "No pets have been marked as adopted yet." : "We couldn’t load adopted pets right now."}
            {!result && <Link href="/adopt" className="store-text-link">Browse adoptable pets</Link>}
          </div>
        )}
        {result && (
          <Pagination page={page} total={result.total} size={PAGE_SIZE} hrefFor={(to) => to > 1 ? "/pets-found-home?page=" + to : "/pets-found-home"} />
        )}
      </section>
    </main>
  );
}
