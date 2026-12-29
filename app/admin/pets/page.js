"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "../../providers";
import { petsApi } from "../../lib/pets";

export default function AdminPets() {
  const { user, authReady } = useApp();
  const router = useRouter();
  const [pets, setPets] = useState(null);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authReady) return;
    if (!user) return router.push("/login");
    if (user.role !== "Admin") return router.push("/");
  }, [authReady, user, router]);

  useEffect(() => {
    if (user?.role !== "Admin") return;

    async function loadPets() {
      try {
        setError("");
        setPets(await petsApi.getAll(null));
      } catch (err) {
        setPets([]);
        setError(err.message || "Failed to load pet listings.");
      }
    }

    loadPets();
  }, [user]);

  const types = useMemo(
    () => [...new Set((pets || []).map((pet) => pet.type).filter(Boolean))],
    [pets]
  );

  const filteredPets = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (pets || []).filter((pet) => {
      const matchesSearch =
        !query ||
        pet.name?.toLowerCase().includes(query) ||
        pet.ownerName?.toLowerCase().includes(query);
      const matchesType = !type || pet.type === type;
      const matchesStatus =
        !status ||
        (status === "available" ? !pet.adopted : pet.adopted);
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [pets, search, type, status]);

  if (!authReady || !user || user.role !== "Admin") {
    return <main className="p-6 text-black">Checking access...</main>;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Pet Management</h2>
        <p className="mt-1 text-sm text-slate-500">
          Review all pet listings and their adoption status.
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search pet or owner"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
        />
        <select
          value={type}
          onChange={(event) => setType(event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
        >
          <option value="">All types</option>
          {types.map((petType) => (
            <option key={petType} value={petType}>{petType}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500"
        >
          <option value="">All statuses</option>
          <option value="available">Available</option>
          <option value="adopted">Adopted</option>
        </select>
      </div>

      {pets === null && <p className="text-slate-500">Loading pet listings...</p>}
      {pets && filteredPets.length === 0 && (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">
          No pet listings match the selected filters.
        </p>
      )}

      {filteredPets.length > 0 && (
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
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPets.map((pet) => (
                  <tr key={pet.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {pet.imageUrl ? (
                          <img
                            src={pet.imageUrl}
                            alt={pet.name}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                            🐾
                          </span>
                        )}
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
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/adopt/${pet.id}`}
                        className="font-medium text-purple-700 hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Owner editing and listing removal are not enabled here because the current backend
        restricts update/delete to the listing owner. Admin-wide pet update/delete authorization
        requires backend changes.
      </div>
    </div>
  );
}
