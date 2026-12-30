"use client";

import SafeImage from "../components/SafeImage";
import { useEffect, useState } from "react";
import Link from "../components/StoreLink";
import { getMyAdoptionRequests } from "../lib/adoptionRequests";
import { useApp } from "../providers";

const statusStyles = {
  Pending: "bg-amber-100 text-amber-700",
  Approved: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700",
};

export default function MyAdoptionRequests() {
  const { user, authReady } = useApp();
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState("");

  async function loadRequests() {
    try {
      setError("");
      setRequests(await getMyAdoptionRequests());
    } catch (err) {
      setRequests([]);
      setError(err.message || "Unable to load your adoption requests.");
    }
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    getMyAdoptionRequests()
      .then((data) => {
        if (active) setRequests(data);
      })
      .catch((err) => {
        if (active) {
          setRequests([]);
          setError(err.message || "Unable to load your adoption requests.");
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!authReady) return <main className="p-6 text-black">Loading...</main>;
  if (!user) {
    return (
      <main className="max-w-md mx-auto mt-10 bg-white p-6 rounded-2xl text-black">
        Please <Link href="/login" className="text-purple-700 underline">log in</Link> to see your adoption requests.
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Adoption Requests</h1>
          <p className="mt-2 text-slate-500">Track applications you have submitted.</p>
        </div>
        <Link href="/adopt" className="rounded-full bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800">
          Browse Available Pets
        </Link>
      </div>

      {requests === null && <p className="mt-8 text-slate-500">Loading your adoption requests...</p>}
      {error && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={loadRequests} className="mt-2 font-medium underline">
            Try again
          </button>
        </div>
      )}
      {requests && requests.length === 0 && !error && (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white py-14 text-center">
          <div className="text-5xl">🐾</div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">No adoption requests yet</h2>
          <p className="mt-2 text-slate-500">When you express interest in a pet, your request will appear here.</p>
          <Link href="/adopt" className="mt-5 inline-block rounded-full bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white">
            Find a Pet
          </Link>
        </div>
      )}

      {requests && requests.length > 0 && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {requests.map((request) => (
            <article key={request.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex gap-4 p-5">
                <SafeImage src={request.petImageUrl} alt={request.petName} className="h-24 w-24 shrink-0 rounded-xl" sizes="96px" emojiClass="text-3xl" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-slate-900">{request.petName}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[request.status] || "bg-slate-100 text-slate-700"}`}>
                      {request.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">📍 {request.petLocation || "Location unavailable"}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Submitted {new Date(request.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-100 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Application message</p>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{request.message}</p>
                {request.status === "Approved" && (
                  <Link href={`/adopt/${request.petId}`} className="mt-3 inline-block text-sm font-semibold text-purple-700 underline">
                    See owner contact
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
