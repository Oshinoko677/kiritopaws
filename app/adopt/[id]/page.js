
"use client";

import { useEffect, useState } from "react";
import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { petsApi } from "../../lib/pets";
import { useApp } from "../../providers";
import AdoptionRequestModal from "../../components/AdoptionRequestModal";

export default function PetDetails() {
  const { id } = useParams();
  const { user } = useApp();

  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showRequest, setShowRequest] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    async function fetchPet() {
      try {
        const data = await petsApi.getById(id);
        setPet(data);
      } catch (err) {
        setError(err.message || "Failed to load pet.");
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchPet();
  }, [id]);

  function getContactHref(contact) {
    if (!contact) return null;
    if (contact.includes("@")) return `mailto:${contact}`;
    return `tel:${contact.replace(/[^\d+]/g, "")}`;
  }

  const isOwner =
    Boolean(user && pet && user.id === pet.ownerId);
  const contactHref = getContactHref(pet?.contact);

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10">
        <p className="text-gray-500">Loading pet details...</p>
      </main>
    );
  }

  if (!error && !pet) notFound();

  if (error) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10">
        <p className="text-red-500">
          {error}
        </p>
        <Link href="/adopt" className="text-purple-700 mt-4 inline-block">
          ← Back to adoption
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">

      <Link
        href="/adopt"
        className="text-purple-700 hover:underline"
      >
        ← Back to pets
      </Link>

      <div className="mt-6 grid md:grid-cols-2 gap-8">

        {/* Pet image */}

        <div className="rounded-2xl overflow-hidden bg-gray-100">
          {pet.imageUrl ? (
            <img
              src={pet.imageUrl}
              alt={pet.name}
              className="w-full h-80 object-cover"
            />
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-400">
              No image available 🐾
            </div>
          )}
        </div>

        {/* Pet information */}

        <div>

          <h1 className="text-3xl font-bold text-gray-900">
            {pet.name}
          </h1>

          <p className="mt-2 text-purple-700 font-medium">
            {pet.type}
          </p>

          <div className="mt-6 space-y-4 text-gray-700">

            <p>
              <strong>Breed:</strong> {pet.breed || "Not specified"}
            </p>

            <p>
              <strong>Age:</strong> {pet.age ?? "Not specified"}
            </p>

            <p>
              <strong>Gender:</strong> {pet.gender || "Not specified"}
            </p>

            <p>
              <strong>Health:</strong> {pet.health || "Not specified"}
            </p>

            <p>
              <strong>Location:</strong> {pet.location || "Not specified"}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {pet.adopted ? "Adopted" : "Available for adoption"}
            </p>

            <div>
              <strong>Description:</strong>
              <p className="mt-2 whitespace-pre-line">
                {pet.story || "No description available."}
              </p>
            </div>

          </div>

          {/* Actions */}

          {isOwner && (
            <Link
              href="/my-pets"
              className="inline-block mt-8 text-purple-700 font-medium underline"
            >
              Manage this pet in My Pets
            </Link>
          )}

          {!pet.adopted && !isOwner && user?.role !== "Admin" && (
            <div className="mt-8">
              <button
                type="button"
                onClick={() => setShowRequest(true)}
                className="bg-purple-700 hover:bg-purple-800 text-white px-6 py-3 rounded-lg font-semibold"
              >
                Adopt / Express Interest
              </button>
            </div>
          )}

          {pet.contact ? (
            <p className="mt-4 text-sm text-slate-600">
              Owner contact:{" "}
              <a href={contactHref} className="text-purple-700 underline">{pet.contact}</a>
            </p>
          ) : (
            <p className="mt-4 text-sm text-slate-600">
              The owner’s contact is shown after your adoption request is approved.
            </p>
          )}

          {notice && (
            <p role="status" className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {notice}
            </p>
          )}

        </div>
      </div>

      {showRequest && (
        <AdoptionRequestModal
          pet={pet}
          onClose={() => setShowRequest(false)}
          onSuccess={() => setNotice("Your adoption request was submitted successfully.")}
        />
      )}

    </main>
  );
}
