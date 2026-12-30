"use client";

import SafeImage from "./SafeImage";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import Link from "./StoreLink";
import { createAdoptionRequest } from "../lib/adoptionRequests";

export default function AdoptionRequestModal({ pet, onClose, onSuccess }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const overlay = useRef(null);
  const panel = useRef(null);
  const exit = useRef(null);

  const closeDialog = useCallback(() => {
    if (submitting || exit.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }

    exit.current = gsap.timeline({ onComplete: onClose })
      .to(overlay.current, { opacity: 0, duration: 0.17, ease: "power2.in" }, 0)
      .to(panel.current, { y: 8, duration: 0.17, ease: "power2.in" }, 0);
  }, [onClose, submitting]);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { duration: 0.24, ease: "power2.out" } })
        .from(overlay.current, { opacity: 0 }, 0)
        .from(panel.current, { y: 12 }, 0);
    });

    return () => {
      exit.current?.kill();
      media.revert();
    };
  }, []);

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") closeDialog();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [closeDialog]);

  async function submit(event) {
    event.preventDefault();
    if (submitting || exit.current) return;

    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      setError("Please introduce yourself and explain why you want to adopt this pet.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await createAdoptionRequest({ petId: pet.id, message: trimmedMessage });
      onSuccess();
      onClose();
    } catch (err) {
      if (err.status === 401) {
        setError("Please log in to submit an adoption request.");
      } else if (err.status === 409) {
        setError(err.message || "An adoption request for this pet already exists.");
      } else {
        setError(err.message || "Unable to submit your adoption request. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div ref={overlay} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="adoption-request-title"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-slate-200 p-5">
          <div>
            <h2 id="adoption-request-title" className="text-xl font-bold text-slate-900">
              Adopt / Express Interest
            </h2>
            <p className="mt-1 text-sm text-slate-500">Submit an application to the pet owner.</p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
            aria-label="Close adoption request"
          >
            ×
          </button>
        </div>

        <form onSubmit={submit} className="p-5">
          <div className="mb-5 flex items-center gap-4 rounded-xl bg-purple-50 p-4">
            <SafeImage src={pet.imageUrl} alt={pet.name} className="h-16 w-16 shrink-0 rounded-xl" sizes="64px" emojiClass="text-2xl" />
            <div>
              <p className="font-bold text-slate-900">{pet.name}</p>
              <p className="text-sm text-slate-600">{pet.type} • {pet.location || "Location unavailable"}</p>
            </div>
          </div>

          <label htmlFor="adoption-message" className="mb-2 block text-sm font-medium text-slate-700">
            Why would you like to adopt {pet.name}? *
          </label>
          <textarea
            id="adoption-message"
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              if (error) setError("");
            }}
            rows={5}
            disabled={submitting}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "adoption-message-error" : undefined}
            className={`w-full resize-y rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${
              error
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-purple-500 focus:ring-purple-100"
            }`}
            placeholder="Introduce yourself, describe your home, and explain why you are a good fit..."
          />
          {error && (
            <div id="adoption-message-error" role="alert" className="mt-2 text-sm text-red-600">
              {error}
              {error.toLowerCase().includes("log in") && (
                <Link href="/login" className="ml-1 font-medium underline">Go to login</Link>
              )}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={closeDialog}
              disabled={submitting}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
