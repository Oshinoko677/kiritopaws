
"use client";

import Skeleton from "../../components/Skeleton";
import SafeImage from "../../components/SafeImage";
import Reveal from "../../components/Reveal";
import { useEffect, useState } from "react";
import { notFound, useParams } from "next/navigation";
import Link from "../../components/StoreLink";
import { petsApi } from "../../lib/pets";
import { Cake, Heart, MapPin, PawPrint, Stethoscope, VenusAndMars } from "lucide-react";
import { meaningful, titleCase } from "../../lib/text.mjs";
import { formatAge } from "../../lib/age.mjs";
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
      <main className="store-shell store-directory">
        <Skeleton kind="detail" label="Loading pet details" />
      </main>
    );
  }

  if (!error && !pet) notFound();

  if (error) {
    return (
      <main className="store-shell store-directory">
        <p className="text-red-700">
          {error}
        </p>
        <Link href="/adopt" className="store-text-link mt-4">
          ← Back to adoption
        </Link>
      </main>
    );
  }

  const facts = [
    { label: "Age", value: formatAge(pet.age), Icon: Cake },
    { label: "Gender", value: titleCase(pet.gender), Icon: VenusAndMars },
    { label: "Breed", value: titleCase(meaningful(pet.breed)), Icon: PawPrint },
    { label: "Location", value: titleCase(meaningful(pet.location)), Icon: MapPin },
    { label: "Health", value: meaningful(pet.health), Icon: Stethoscope },
  ];

  return (
    <main className="store-shell store-directory">

      <Link
        href="/adopt"
        className="store-text-link store-back"
      >
        ← Back to pets
      </Link>

      <Reveal className="store-panel grid gap-6 p-4 md:grid-cols-2 md:gap-8 md:p-6">

        {/* Pet image */}

        <div className="self-start overflow-hidden rounded-xl">
          <SafeImage key={pet.imageUrl} src={pet.imageUrl} alt={pet.name} className="w-full aspect-4/3" sizes="(max-width: 768px) 100vw, 512px" eager />
        </div>

        <div className="pet-info">
          <div>
            <p className="font-semibold text-purple-700">{pet.type}{pet.adopted && " · Adopted"}</p>
            <h1 className="store-page-title mt-1">{titleCase(pet.name)}</h1>
          </div>

          {!pet.adopted && !isOwner && user?.role !== "Admin" && (
            <div className="pet-ask">
              <button type="button" onClick={() => setShowRequest(true)} className="store-button w-full">
                <Heart size={18} aria-hidden="true" /> Ask to adopt {titleCase(pet.name)}
              </button>
            </div>
          )}

          <dl className="pet-facts">
            {facts.map(({ label, value, Icon }) => (
              <div key={label}>
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                <dt>{label}</dt>
                <dd>{value || "Not specified"}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h2 className="store-panel-title">About {titleCase(pet.name)}</h2>
            <p className="mt-2 whitespace-pre-line text-gray-700">
              {meaningful(pet.story) || "The owner hasn’t added a story yet."}
            </p>
          </section>

          {isOwner && (
            <Link href="/my-pets" className="store-text-link">Manage this pet in My pets</Link>
          )}

          <p className="text-sm text-gray-600">
            {pet.contact ? (
              <>Owner contact: <a href={contactHref} className="text-purple-700 underline">{pet.contact}</a></>
            ) : "You’ll see the owner’s contact once they approve your request."}
          </p>

          {notice && (
            <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {notice}
            </p>
          )}

        </div>
      </Reveal>

      {showRequest && (
        <AdoptionRequestModal
          pet={pet}
          onClose={() => setShowRequest(false)}
          onSuccess={() => setNotice("Your adoption request was sent.")}
        />
      )}

    </main>
  );
}
