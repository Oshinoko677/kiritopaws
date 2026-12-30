"use client";

import SafeImage from "./SafeImage";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { gsap } from "gsap";
import { titleCase } from "../lib/text.mjs";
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
    <div ref={overlay} className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1b2e]/50 p-4">
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="adoption-request-title"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-purple-200 p-5">
          <div>
            <h2 id="adoption-request-title" className="store-panel-title">
              Ask to adopt {titleCase(pet.name)}
            </h2>
            <p className="mt-1 text-sm text-gray-500">Your message goes to the pet’s owner.</p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            disabled={submitting}
            className="store-icon-button"
            aria-label="Close adoption request"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={submit} className="p-5">
          <div className="mb-5 flex items-center gap-4 rounded-xl bg-purple-50 p-4">
            <SafeImage src={pet.imageUrl} alt={pet.name} className="h-16 w-16 shrink-0 rounded-xl" sizes="64px" emojiClass="text-2xl" />
            <div>
              <p className="font-bold">{titleCase(pet.name)}</p>
              <p className="text-sm text-gray-600">{pet.type} • {titleCase(pet.location) || "Location unavailable"}</p>
            </div>
          </div>

          <label htmlFor="adoption-message" className="store-label">
            Why would you like to adopt {titleCase(pet.name)}? *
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
            className="store-input resize-y"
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
              className="store-button store-button-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="store-button"
            >
              {submitting ? "Sending..." : "Send request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
