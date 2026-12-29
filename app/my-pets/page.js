
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { petsApi } from "../lib/pets";

export default function MyPets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  async function fetchMyPets() {
    try {
      setLoading(true);
      setError("");

      const data = await petsApi.getMyPets();
      setPets(data || []);
    } catch (err) {
      setError(err.message || "Failed to load your pets.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    petsApi
      .getMyPets()
      .then((data) => setPets(data || []))
      .catch((err) => setError(err.message || "Failed to load your pets."))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this pet?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      await petsApi.delete(id);
      await fetchMyPets();
    } catch (err) {
      setError(err.message || "Failed to delete pet.");
      setDeletingId(null);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">

      {/* Header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            My Pets 🐾
          </h1>

          <p className="text-gray-500 mt-2">
            Manage the pets you have posted for adoption.
          </p>
        </div>

        <Link
          href="/adopt/new"
          className="bg-purple-700 hover:bg-purple-800 text-white px-5 py-2.5 rounded-full"
        >
          + Post a Pet
        </Link>

      </div>

      {/* Loading */}

      {loading && (
        <p className="mt-8 text-gray-500">
          Loading your pets...
        </p>
      )}

      {/* Error */}

      {!loading && error && (
        <div className="mt-8">
          <p className="text-red-600">{error}</p>

          <button
            onClick={fetchMyPets}
            className="mt-3 text-purple-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty */}

      {!loading && !error && pets.length === 0 && (
        <div className="mt-10 text-center py-16 bg-gray-50 rounded-2xl">

          <div className="text-5xl">🐶</div>

          <h2 className="text-xl font-semibold mt-4">
            You haven&apos;t posted any pets yet.
          </h2>

          <p className="text-gray-500 mt-2">
            Share a pet and help them find a loving home.
          </p>

          <Link
            href="/adopt/new"
            className="inline-block mt-5 bg-purple-700 text-white px-6 py-2 rounded-full"
          >
            Post Your First Pet
          </Link>

        </div>
      )}

      {/* Pets grid */}

      {!loading && !error && pets.length > 0 && (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

          {pets.map((pet) => (
            <div
              key={pet.id}
              className="bg-white border rounded-2xl overflow-hidden shadow-sm"
            >

              {/* Image */}

              {pet.imageUrl ? (
                <img
                  src={pet.imageUrl}
                  alt={pet.name}
                  className="w-full h-52 object-cover"
                />
              ) : (
                <div className="w-full h-52 bg-gray-100 flex items-center justify-center text-5xl">
                  🐾
                </div>
              )}

              <div className="p-4">

                <div className="flex justify-between items-center gap-2">

                  <h2 className="text-xl font-bold text-gray-900">
                    {pet.name}
                  </h2>

                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      pet.adopted
                        ? "bg-green-100 text-green-700"
                        : "bg-purple-100 text-purple-700"
                    }`}
                  >
                    {pet.adopted ? "Adopted" : "Available"}
                  </span>

                </div>

                <p className="text-gray-500 mt-1">
                  {pet.type} {pet.breed ? `• ${pet.breed}` : ""}
                </p>

                <p className="text-gray-500 text-sm mt-2">
                  {pet.age != null ? `${pet.age} years old` : "Age not specified"}
                </p>

                {/* Actions */}

                <div className="flex gap-2 mt-5">

                  <Link
                    href={`/adopt/${pet.id}`}
                    className="flex-1 text-center border border-purple-700 text-purple-700 py-2 rounded-lg text-sm"
                  >
                    View
                  </Link>

                  <Link
                    href={`/adopt/${pet.id}/edit`}
                    className="flex-1 text-center bg-purple-700 text-white py-2 rounded-lg text-sm"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(pet.id)}
                    disabled={deletingId === pet.id}
                    className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm disabled:opacity-50"
                  >
                    {deletingId === pet.id ? "Deleting..." : "Delete"}
                  </button>

                </div>

              </div>

            </div>
          ))}

        </div>
      )}

    </main>
  );
}
