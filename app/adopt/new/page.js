
"use client";

import PhotoInput from "../../components/PhotoInput";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Reveal from "../../components/Reveal";
import Link from "../../components/StoreLink";
import { petsApi } from "../../lib/pets";
import { useApp } from "../../providers";

const STEPS = [
  { title: "Your pet", fields: ["name", "type", "breed", "age", "gender", "location"] },
  { title: "Photo and story", fields: ["imageUrl", "health", "story"] },
  { title: "Contact", fields: ["contact"] },
];

export default function NewPet() {
  const router = useRouter();
  const { user, authReady } = useApp();

  useEffect(() => {
    if (authReady && !user) router.push("/login");
  }, [authReady, user, router]);
  const formRef = useRef(null);
  const redirectTimer = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    type: "",
    breed: "",
    age: "",
    gender: "",
    location: "",
    health: "",
    story: "",
    imageUrl: "",
    contact: "",
  });

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  function validateField(name, value) {
    const trimmedValue = String(value).trim();

    switch (name) {
      case "name":
        return trimmedValue ? "" : "Please enter the pet's name.";
      case "type":
        return value ? "" : "Please select a pet type.";
      case "age":
        if (!trimmedValue) return "";
        return Number.isFinite(Number(trimmedValue)) && Number(trimmedValue) >= 0
          ? ""
          : "Age must be a valid non-negative number.";
      case "location":
        return trimmedValue ? "" : "Please enter the pet's location.";
      case "contact":
        return trimmedValue ? "" : "Please enter your contact information.";
      case "imageUrl":
        if (!trimmedValue) return "";
        try {
          const url = new URL(trimmedValue);
          return ["http:", "https:"].includes(url.protocol)
            ? ""
            : "Image URL must use http or https.";
        } catch {
          return "Please enter a valid image URL.";
        }
      default:
        return "";
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value),
      }));
    }
  }

  const [uploading, setUploading] = useState(false);
  const [step, setStep] = useState(0);
  const stepTitle = useRef(null);
  const lastStep = step === STEPS.length - 1;

  function goTo(next) {
    setStep(next);
    setError("");
    // Wait for the new step to render, then move focus to its heading
    requestAnimationFrame(() => stepTitle.current?.focus());
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const nextFieldErrors = STEPS[step].fields.reduce((result, name) => {
      const message = validateField(name, formData[name]);
      if (message) result[name] = message;
      return result;
    }, {});

    setFieldErrors(nextFieldErrors);

    const firstInvalidField = Object.keys(nextFieldErrors)[0];
    if (firstInvalidField) {
      formRef.current
        ?.querySelector(`[name="${firstInvalidField}"]`)
        ?.focus();
      return;
    }

    if (!lastStep) {
      goTo(step + 1);
      return;
    }

    const petData = {
      name: formData.name.trim(),
      type: formData.type,
      breed: formData.breed.trim() || null,
      age: formData.age.trim() || null,
      gender: formData.gender || null,
      location: formData.location.trim(),
      health: formData.health.trim() || null,
      story: formData.story.trim() || null,
      imageUrl: formData.imageUrl.trim() || null,
      contact: formData.contact.trim(),
    };

    try {
      setLoading(true);

      await petsApi.create(petData);

      setSuccess("Pet posted. Taking you to My pets.");
      redirectTimer.current = setTimeout(() => router.push("/my-pets"), 1200);
    } catch (err) {
      console.error("Create pet error:", err);
      setError(
        err.message || "Unable to post your pet. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "store-input";

  const labelClass =
    "store-label";

  function fieldError(fieldName) {
    if (!fieldErrors[fieldName]) return null;

    return (
      <p
        id={`${fieldName}-error`}
        className="mt-2 text-sm text-red-600"
        role="alert"
      >
        {fieldErrors[fieldName]}
      </p>
    );
  }

  return (
    <main className="store-shell store-directory store-narrow">
      <Link
        href="/adopt"
        className="store-text-link store-back"
      >
        ← Back to adoption
      </Link>

      <div>
        <h1 className="store-page-title">
          Post a pet
        </h1>

        <p className="store-lede">
          Help your pet find a loving home.
        </p>
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 store-panel p-5 sm:p-6"
      >
        <div className="form-steps" aria-hidden="true">
          {STEPS.map(({ title }, i) => <span key={title} data-done={i <= step || undefined} />)}
        </div>
        <p className="mt-4 text-sm text-gray-600">Step {step + 1} of {STEPS.length}</p>
        <h2 ref={stepTitle} tabIndex={-1} className="store-panel-title outline-none">{STEPS[step].title}</h2>

        <Reveal key={step} className="mt-5 space-y-5">
        {step === 0 && <>
        {/* Pet name */}
        <div>
          <label htmlFor="pet-name" className={labelClass}>
            Pet name *
          </label>

          <input
            id="pet-name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "name-error" : undefined}
            className={inputClass}
            placeholder="Enter pet name"
          />
          {fieldError("name")}
        </div>

        {/* Pet type */}
        <div>
          <label htmlFor="pet-type" className={labelClass}>
            Pet type *
          </label>

          <select
            id="pet-type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.type)}
            aria-describedby={fieldErrors.type ? "type-error" : undefined}
            className={inputClass}
          >
            <option value="">Select pet type</option>
            <option value="Dog">Dog</option>
            <option value="Cat">Cat</option>
            <option value="Bird">Bird</option>
            <option value="Rabbit">Rabbit</option>
            <option value="Other">Other</option>
          </select>
          {fieldError("type")}
        </div>

        <div>
          <label htmlFor="pet-breed" className={labelClass}>
            Breed
          </label>
          <input
            id="pet-breed"
            name="breed"
            value={formData.breed}
            onChange={handleChange}
            className={inputClass}
            placeholder="e.g. Labrador"
          />
        </div>

        {/* Age */}
        <div>
          <label htmlFor="pet-age" className={labelClass}>
            Age (years)
          </label>

          <input
            id="pet-age"
            type="number"
            name="age"
            min="0"
            step="any"
            value={formData.age}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.age)}
            aria-describedby={fieldErrors.age ? "age-error" : undefined}
            className={inputClass}
            placeholder="Enter age"
          />
          {fieldError("age")}
        </div>

        {/* Gender */}
        <div>
          <label htmlFor="pet-gender" className={labelClass}>
            Gender
          </label>

          <select
            id="pet-gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        {/* Location */}
        <div>
          <label htmlFor="pet-location" className={labelClass}>
            Location *
          </label>

          <input
            id="pet-location"
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.location)}
            aria-describedby={
              fieldErrors.location ? "location-error" : undefined
            }
            className={inputClass}
            placeholder="Enter location"
          />
          {fieldError("location")}
        </div>

        </>}

        {step === 1 && <>
        {/* Health */}
        <div>
          <label htmlFor="pet-health" className={labelClass}>
            Health information
          </label>

          <input
            id="pet-health"
            type="text"
            name="health"
            value={formData.health}
            onChange={handleChange}
            className={inputClass}
            placeholder="e.g. Healthy, vaccinated"
          />
        </div>

        {/* Photo */}
        <PhotoInput
          value={formData.imageUrl}
          error={fieldErrors.imageUrl}
          onBusy={setUploading}
          onChange={(url) => {
            setFormData((prev) => ({ ...prev, imageUrl: url }));
            setFieldErrors((prev) => ({ ...prev, imageUrl: "" }));
          }}
        />

        {/* Story */}
        <div>
          <label htmlFor="pet-story" className={labelClass}>
            Story
          </label>

          <textarea
            id="pet-story"
            name="story"
            value={formData.story}
            onChange={handleChange}
            rows={4}
            className={inputClass}
            placeholder="Tell people about your pet"
          />
        </div>

        </>}

        {step === 2 && <>
        {/* Contact */}
        <div>
          <label htmlFor="pet-contact" className={labelClass}>
            Contact (phone or email) *
          </label>

          <input
            id="pet-contact"
            type="text"
            name="contact"
            value={formData.contact}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.contact)}
            aria-describedby={
              fieldErrors.contact ? "contact-error" : undefined
            }
            className={inputClass}
            placeholder="Enter phone number or email"
          />
          {fieldError("contact")}
        </div>

        </>}
        </Reveal>

        {success && (
          <div
            role="status"
            className="mt-5 bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 text-sm"
          >
            {success}
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mt-5 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm whitespace-pre-line"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-between gap-3">
          {step > 0 && (
            <button type="button" onClick={() => goTo(step - 1)} disabled={loading || uploading} className="store-button store-button-outline">
              Back
            </button>
          )}
          <button type="submit" disabled={loading || uploading || Boolean(success)} className="store-button ml-auto">
            {loading ? "Posting..." : lastStep ? "Post pet" : "Next"}
          </button>
        </div>
      </form>
    </main>
  );
}
