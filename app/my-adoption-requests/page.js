"use client";

import Skeleton from "../components/Skeleton";
import SafeImage from "../components/SafeImage";
import { useEffect, useState } from "react";
import Link from "../components/StoreLink";
import Reveal from "../components/Reveal";
import StoreMessage from "../components/StoreMessage";
import { HeartHandshake } from "lucide-react";
import { getMyAdoptionRequests } from "../lib/adoptionRequests";
import { titleCase } from "../lib/text.mjs";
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

  if (!authReady) return <main className="store-shell store-directory store-narrow"><Skeleton kind="list" /></main>;
  if (!user) {
    return (
      <StoreMessage Icon={HeartHandshake} title="Log in to see your adoption requests" actions={<Link href="/login" className="store-button">Log in</Link>} />
    );
  }

  return (
    <main className="store-shell store-directory">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="store-page-title">My adoption requests</h1>
          <p className="store-lede">Track requests you have sent.</p>
        </div>
        <Link href="/adopt" className="store-button">
          Browse available pets
        </Link>
      </div>

      {requests === null && <Skeleton kind="list" label="Loading your adoption requests" />}
      {error && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <p>{error}</p>
          <button type="button" onClick={loadRequests} className="mt-2 font-medium underline">
            Try again
          </button>
        </div>
      )}
      {requests && requests.length === 0 && !error && (
        <div className="mt-10 store-panel px-4 py-14 text-center">
          <span className="store-message-icon"><HeartHandshake size={26} aria-hidden="true" /></span>
          <h2 className="store-panel-title">No adoption requests yet</h2>
          <p className="mt-2 text-gray-500">When you ask to adopt a pet, your request will appear here.</p>
          <Link href="/adopt" className="store-button mt-5">
            Find a pet
          </Link>
        </div>
      )}

      {requests && requests.length > 0 && (
        <Reveal className="mt-8 grid gap-4 md:grid-cols-2" perItem>
          {requests.map((request) => (
            <article key={request.id} className="store-panel overflow-hidden">
              <div className="flex gap-4 p-5">
                <SafeImage src={request.petImageUrl} alt={request.petName} className="h-24 w-24 shrink-0 rounded-xl" sizes="96px" emojiClass="text-3xl" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-gray-900">{titleCase(request.petName)}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[request.status] || "bg-gray-100 text-gray-700"}`}>
                      {request.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">{titleCase(request.petLocation) || "Location unavailable"}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    Submitted {new Date(request.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="border-t border-gray-100 p-5">
                <p className="text-xs font-semibold text-gray-500">Your message</p>
                <p className="mt-2 whitespace-pre-line text-sm text-gray-700">{request.message}</p>
                {request.status === "Approved" && (
                  <Link href={`/adopt/${request.petId}`} className="mt-3 inline-block text-sm font-semibold text-purple-700 underline">
                    See owner contact
                  </Link>
                )}
              </div>
            </article>
          ))}
        </Reveal>
      )}
    </main>
  );
}
