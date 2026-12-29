"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { PET_TYPES } from "../lib/constants";
import { petsApi } from "../lib/pets";
import PetCard from "../components/PetCard";
import AdoptionRequestModal from "../components/AdoptionRequestModal";
import { useApp } from "../providers";

function Adopt() {
  const searchParams = useSearchParams();
  const { user } = useApp();
  const type = searchParams.get("type") || "";

  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPet, setSelectedPet] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    async function fetchPets() {
      try {
        setLoading(true);
        setError("");

        const data = await petsApi.getAll(false, type);
        setPets(data || []);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to load pets.");
      } finally {
        setLoading(false);
      }
    }

    fetchPets();
  }, [type]);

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
    <main className="max-w-6xl mx-auto px-4 mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-black">
          Pets looking for a home 🐾
        </h1>

        <Link
          href="/adopt/new"
          className="bg-purple-700 text-white px-5 py-2 rounded-full text-sm"
        >
          Post a pet
        </Link>
      </div>

      {/* Pet type filters */}

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        <Link
          href="/adopt"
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
            href={"/adopt?type=" + encodeURIComponent(t)}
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
          No pets here yet. Be the first to post one.
        </p>
      )}

      {/* Pet cards */}

      {!loading && !error && pets.length > 0 && (
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {pets.map((pet) => (
            <PetCard key={pet.id} pet={pet} onAdopt={openRequest} />
          ))}
        </div>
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
