
"use client";

import Skeleton from "../components/Skeleton";
import SafeImage from "../components/SafeImage";
import { useEffect, useState } from "react";
import Link from "../components/StoreLink";
import Reveal from "../components/Reveal";
import StoreMessage from "../components/StoreMessage";
import { PawPrint } from "lucide-react";
import { useFeedback } from "../components/Feedback";
import { titleCase } from "../lib/text.mjs";
import { useApp } from "../providers";
import { petsApi } from "../lib/pets";
import { formatAge } from "../lib/age.mjs";
import { PAGE_SIZE } from "../lib/paging.mjs";
import Pagination from "../components/Pagination";

export default function MyPets() {
  const { user, authReady } = useApp();

  if (!authReady) return <main className="store-shell store-directory"><Skeleton kind="cards" /></main>;
  if (!user) {
    return (
      <StoreMessage Icon={PawPrint} title="Log in to see your pets" actions={<Link href="/login" className="store-button">Log in</Link>} />
    );
  }
  return <PetList />;
}

function PetList() {
  const { confirm } = useFeedback();
  const [result, setResult] = useState({ key: null, pets: [], total: 0, error: "" });
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const key = page + ":" + reload;
  const loading = result.key !== key;
  const { pets, total } = result;
  const error = deleteError || result.error;

  const fetchMyPets = () => {
    setDeleteError("");
    setReload((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    petsApi
      .getMyPets({ page })
      .then((data) => {
        if (active) setResult({ key, ...data, error: "" });
      })
      .catch((err) => {
        if (active) setResult({ key, pets: [], total: 0, error: err.message || "Failed to load your pets." });
      });
    return () => {
      active = false;
    };
  }, [key, page]);

  async function handleDelete({ id, name }) {
    const confirmed = await confirm({
      title: `Delete ${titleCase(name)}?`,
      text: "This removes the listing and its adoption requests. You can’t undo this.",
      action: "Delete pet",
      cancel: "Keep pet",
    });

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setDeleteError("");

      await petsApi.delete(id);
      // Removing the only pet on a later page steps back one page
      if (pets.length === 1 && page > 1) setPage(page - 1);
      else setReload((n) => n + 1);
    } catch (err) {
      setDeleteError(err.message || "Failed to delete pet.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="store-shell store-directory">

      {/* Header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h1 className="store-page-title">
            My pets
          </h1>

          <p className="store-lede">
            Manage the pets you have posted for adoption.
          </p>
        </div>

        <Link
          href="/adopt/new"
          className="store-button"
        >
          Post a pet
        </Link>

      </div>

      {/* Loading */}

      {loading && (
        <Skeleton kind="cards" label="Loading your pets" />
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
        <div className="mt-10 store-panel px-4 py-14 text-center">

          <span className="store-message-icon"><PawPrint size={26} aria-hidden="true" /></span>

          <h2 className="store-panel-title">
            No pets posted yet
          </h2>

          <p className="text-gray-500 mt-2">
            Share a pet and help them find a loving home.
          </p>

          <Link
            href="/adopt/new"
            className="store-button mt-5"
          >
            Post your first pet
          </Link>

        </div>
      )}

      {/* Pets grid */}

      {!loading && !error && pets.length > 0 && (
        <Reveal className="mt-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5" perItem>

          {pets.map((pet) => (
            <div
              key={pet.id}
              className="store-panel overflow-hidden"
            >

              {/* Image */}

              <SafeImage src={pet.imageUrl} alt={pet.name} className="w-full h-52" sizes="(max-width: 640px) 100vw, 360px" />

              <div className="p-4">

                <div className="flex justify-between items-center gap-2">

                  <h2 className="text-xl font-bold text-gray-900">
                    {titleCase(pet.name)}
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
                  {formatAge(pet.age) ? `Age: ${formatAge(pet.age)}` : "Age not specified"}
                </p>

                {/* Actions */}

                <div className="flex gap-2 mt-5">

                  <Link
                    href={`/adopt/${pet.id}`}
                    className="store-button store-button-outline flex-1"
                  >
                    View
                  </Link>

                  <Link
                    href={`/adopt/${pet.id}/edit`}
                    className="store-button flex-1"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(pet)}
                    disabled={deletingId === pet.id}
                    className="store-button store-button-danger flex-1"
                  >
                    {deletingId === pet.id ? "Deleting..." : "Delete"}
                  </button>

                </div>

              </div>

            </div>
          ))}

        </Reveal>
      )}

      {!loading && !error && (
        <Pagination page={page} total={total} size={PAGE_SIZE} onPage={setPage} />
      )}

    </main>
  );
}
