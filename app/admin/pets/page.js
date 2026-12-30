"use client";

import Skeleton from "../../components/Skeleton";
import { useFeedback } from "../../components/Feedback";
import SafeImage from "../../components/SafeImage";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "../../providers";
import { petsApi } from "../../lib/pets";
import { PET_TYPES } from "../../lib/constants";
import { ADMIN_PAGE_SIZE } from "../../lib/paging.mjs";
import Pagination from "../../components/Pagination";

export default function AdminPets() {
  const { confirm } = useFeedback();
  const { user, authReady } = useApp();
  const router = useRouter();
  const [result, setResult] = useState({ pets: null, total: 0, error: "" });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [reload, setReload] = useState(0);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const { pets, total, error } = result;

  useEffect(() => {
    if (!authReady) return;
    if (!user) return router.push("/login");
    if (user.role !== "Admin") return router.push("/");
  }, [authReady, user, router]);

  useEffect(() => {
    if (user?.role !== "Admin") return;
    let active = true;
    const adopted = status ? status === "adopted" : null;
    petsApi
      .search({ adopted, type, q: search.trim(), page, size: ADMIN_PAGE_SIZE })
      .then((data) => {
        if (active) setResult({ ...data, error: "" });
      })
      .catch((err) => {
        if (active) setResult({ pets: [], total: 0, error: err.message || "Failed to load pet listings." });
      });
    return () => {
      active = false;
    };
  }, [user, search, type, status, page, reload]);

  // A new filter starts again at the first page
  const filterBy = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  async function remove(pet) {
    const sure = await confirm({
      title: `Delete ${pet.name}?`,
      text: "This removes the listing and its adoption requests. You can’t undo this.",
      action: "Delete pet",
      cancel: "Keep pet",
    });
    if (!sure) return;
    setDeletingId(pet.id);
    setDeleteError("");
    try {
      await petsApi.delete(pet.id);
      // Removing the only pet on a later page steps back one page
      if (pets.length === 1 && page > 1) setPage(page - 1);
      else setReload((n) => n + 1);
    } catch (err) {
      setDeleteError(err.message || "Failed to delete the listing.");
    } finally {
      setDeletingId(null);
    }
  }

  if (!authReady || !user || user.role !== "Admin") {
    return <Skeleton kind="rows" label="Checking access" />;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Pet Management</h2>
        <p className="mt-1 text-sm text-slate-500">
          Review all pet listings and their adoption status.
        </p>
      </div>

      {(deleteError || error) && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {deleteError || error}
        </p>
      )}

      <div className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
        <input
          value={search}
          onChange={filterBy(setSearch)}
          placeholder="Search pet or owner"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
        />
        <select
          value={type}
          onChange={filterBy(setType)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
        >
          <option value="">All types</option>
          {PET_TYPES.map((petType) => (
            <option key={petType} value={petType}>{petType}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={filterBy(setStatus)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
        >
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="adopted">Adopted</option>
        </select>
      </div>

      {pets === null && <Skeleton kind="rows" label="Loading pet listings" />}
      {pets && pets.length === 0 && (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">
          No pet listings match the selected filters.
        </p>
      )}

      {pets?.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Pet</th>
                  <th className="px-5 py-3">Owner</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pets.map((pet) => (
                  <tr key={pet.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <SafeImage src={pet.imageUrl} alt={pet.name} className="h-12 w-12 shrink-0 rounded-lg" sizes="48px" emojiClass="text-base" />
                        <span className="font-semibold text-slate-900">{pet.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{pet.ownerName || "Unknown"}</td>
                    <td className="px-5 py-4">{pet.type}</td>
                    <td className="px-5 py-4 text-slate-600">{pet.location || "-"}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          pet.adopted
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-purple-100 text-purple-700"
                        }`}
                      >
                        {pet.adopted ? "Adopted" : "Available"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <Link
                        href={`/adopt/${pet.id}`}
                        className="font-medium text-purple-700 hover:underline"
                      >
                        View
                      </Link>
                      <Link
                        href={`/adopt/${pet.id}/edit`}
                        className="ml-4 font-medium text-purple-700 hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(pet)}
                        disabled={deletingId === pet.id}
                        className="ml-4 font-medium text-red-700 hover:underline disabled:opacity-60"
                      >
                        {deletingId === pet.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <Pagination page={page} total={total} size={ADMIN_PAGE_SIZE} onPage={setPage} />
    </div>
  );
}
