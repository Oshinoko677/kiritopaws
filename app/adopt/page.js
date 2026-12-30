"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "../components/StoreLink";
import { useRouter, useSearchParams } from "next/navigation";

import { PET_TYPES } from "../lib/constants";
import { petsApi } from "../lib/pets";
import { PAGE_SIZE, parsePage } from "../lib/paging.mjs";
import PetCard from "../components/PetCard";
import Reveal from "../components/Reveal";
import Pagination from "../components/Pagination";
import AdoptionRequestModal from "../components/AdoptionRequestModal";
import { useApp } from "../providers";
import { useStoreNavigation } from "../components/StoreNavigation";

function Adopt() {
  const router = useRouter();
  const { navigate } = useStoreNavigation();
  const searchParams = useSearchParams();
  const { user } = useApp();
  const type = searchParams.get("type") || "";
  const location = (searchParams.get("location") || "").trim();
  const page = parsePage(searchParams.get("page"));

  const [result, setResult] = useState({ key: null, pets: [], total: 0, error: "" });
  const [selectedPet, setSelectedPet] = useState(null);
  const [notice, setNotice] = useState("");

  const key = JSON.stringify([type, location, page]);
  const loading = result.key !== key;
  const { pets, total, error } = result;

  useEffect(() => {
    let active = true;
    petsApi
      .search({ type, location, page })
      .then((data) => {
        if (active) setResult({ key, ...data, error: "" });
      })
      .catch((err) => {
        console.error(err);
        if (active) setResult({ key, pets: [], total: 0, error: err.message || "Failed to load pets." });
      });
    return () => {
      active = false;
    };
  }, [key, type, location, page]);

  const hrefFor = (next) => {
    const values = { type, location, page: 1, ...next };
    const params = new URLSearchParams();
    if (values.type) params.set("type", values.type);
    if (values.location) params.set("location", values.location);
    if (values.page > 1) params.set("page", values.page);
    return "/adopt" + (params.size ? "?" + params : "");
  };

  function searchLocation(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("location").trim();
    const href = hrefFor({ location: value });
    if (!navigate(href)) router.push(href);
  }

  const chip = "rounded-full px-4 py-1.5 text-sm whitespace-nowrap ";

  function openRequest(pet) {
    if (user?.role === "Admin") {
      setNotice("Administrators cannot submit customer adoption requests.");
      return;
    }
    setNotice("");
    setSelectedPet(pet);
  }

  return (
    <main className="store-shell store-directory">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="store-page-title">
          Pets looking for a home
        </h1>

        <Link
          href="/adopt/new"
          data-motion="control" className="store-button"
        >
          Post a pet
        </Link>
      </div>

      {/* Pet type filters */}

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        <Link
          href={hrefFor({ type: "" })}
          className={
            chip +
            (!type ? "bg-purple-700 text-white" : "bg-white text-purple-900")
          }
        >
          All
        </Link>

        {PET_TYPES.map((t) => (
          <Link
            key={t}
            href={hrefFor({ type: t })}
            className={
              chip +
              (type === t
                ? "bg-purple-700 text-white"
                : "bg-white text-purple-900")
            }
          >
            {t}
          </Link>
        ))}
      </div>

      {/* Location search. The key resets the box when the address changes. */}

      <form key={location} onSubmit={searchLocation} role="search" className="mt-3 flex flex-wrap items-center gap-2">
        <input
          name="location"
          defaultValue={location}
          aria-label="Search by location"
          placeholder="Search by location, e.g. Lalitpur"
          className="w-full max-w-xs rounded-full border border-purple-200 bg-white px-4 py-2 text-sm text-black outline-none focus:border-purple-400"
        />
        <button type="submit" className="rounded-full bg-purple-700 px-4 py-2 text-sm text-white">Search</button>
        {location && (
          <Link href={hrefFor({ location: "" })} className="text-sm text-purple-700 underline">Clear</Link>
        )}
      </form>

      {notice && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
        >
          {notice}
        </div>
      )}

      {/* Loading */}

      {loading && <p className="mt-6 text-gray-500">Loading pets...</p>}

      {/* Error */}

      {!loading && error && <p className="mt-6 text-red-500">{error}</p>}

      {/* Empty state */}

      {!loading && !error && pets.length === 0 && (
        <p className="mt-6 text-gray-500">
          {location || type || page > 1 ? "No pets match this search." : "No pets here yet. Be the first to post one."}
        </p>
      )}

      {/* Pet cards */}

      {!loading && !error && pets.length > 0 && (
        <Reveal className="store-grid mt-6" perItem>
          {pets.map((pet) => (
            <PetCard key={pet.id} pet={pet} onAdopt={openRequest} />
          ))}
        </Reveal>
      )}

      {!loading && !error && (
        <Pagination page={page} total={total} size={PAGE_SIZE} hrefFor={(to) => hrefFor({ page: to })} />
      )}

      {selectedPet && (
        <AdoptionRequestModal
          pet={selectedPet}
          onClose={() => setSelectedPet(null)}
          onSuccess={() =>
            setNotice("Your adoption request was submitted successfully.")
          }
        />
      )}
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Adopt />
    </Suspense>
  );
}
