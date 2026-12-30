
"use client";

import PhotoInput from "../../components/PhotoInput";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "../../components/StoreLink";
import { petsApi } from "../../lib/pets";
import { useApp } from "../../providers";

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

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const nextFieldErrors = Object.keys(formData).reduce((result, name) => {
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

      setSuccess("Pet posted successfully! Redirecting to My Pets.");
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
    "w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500";

  function getInputClass(fieldName) {
    return `${inputClass} ${
      fieldErrors[fieldName]
        ? "border-red-500 focus:border-red-500 focus:ring-red-200"
        : ""
    }`;
  }

  const labelClass =
    "block text-sm font-medium text-gray-700 mb-2";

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
    <main className="max-w-2xl mx-auto px-4 py-8">
      <Link
        href="/adopt"
        className="text-purple-700 hover:underline"
      >
        ← Back to adoption
      </Link>

      <div className="mt-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Post a Pet 🐾
        </h1>

        <p className="text-gray-500 mt-2">
          Help your pet find a loving home.
        </p>
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 bg-white rounded-2xl border shadow-sm p-6 space-y-5"
      >
        {/* Pet name */}
        <div>
          <label htmlFor="pet-name" className={labelClass}>
            Pet Name *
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
            className={getInputClass("name")}
            placeholder="Enter pet name"
          />
          {fieldError("name")}
        </div>

        {/* Pet type */}
        <div>
          <label htmlFor="pet-type" className={labelClass}>
            Pet Type *
          </label>

          <select
            id="pet-type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            required
            aria-invalid={Boolean(fieldErrors.type)}
            aria-describedby={fieldErrors.type ? "type-error" : undefined}
            className={getInputClass("type")}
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
            className={getInputClass("age")}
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
            className={getInputClass("location")}
            placeholder="Enter location"
          />
          {fieldError("location")}
        </div>

        {/* Health */}
        <div>
          <label htmlFor="pet-health" className={labelClass}>
            Health Information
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

        {/* Image URL */}
        <div>
          <label htmlFor="pet-image-url" className={labelClass}>
            Image URL
          </label>

          <input
            id="pet-image-url"
            type="url"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.imageUrl)}
            aria-describedby={
              fieldErrors.imageUrl ? "imageUrl-error" : undefined
            }
            className={getInputClass("imageUrl")}
            placeholder="https://example.com/pet.jpg"
          />
          {fieldError("imageUrl")}
          <div className="mt-3">
            <PhotoInput
              onBusy={setUploading}
              onUpload={(url) => {
                setFormData((prev) => ({ ...prev, imageUrl: url }));
                setFieldErrors((prev) => ({ ...prev, imageUrl: "" }));
              }}
            />
          </div>
        </div>

        {/* Story */}
        <div>
          <label htmlFor="pet-story" className={labelClass}>
            Pet Story / Description
          </label>

          <textarea
            id="pet-story"
            name="story"
            value={formData.story}
            onChange={handleChange}
            rows={4}
            className={inputClass}
            placeholder="Tell us about your pet..."
          />
        </div>

        {/* Contact */}
        <div>
          <label htmlFor="pet-contact" className={labelClass}>
            Contact Information *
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
            className={getInputClass("contact")}
            placeholder="Enter phone number or email"
          />
          {fieldError("contact")}
        </div>

        {success && (
          <div
            role="status"
            className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 text-sm"
          >
            {success}
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm whitespace-pre-line"
          >
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || uploading}
          className="w-full bg-purple-700 hover:bg-purple-800 text-white py-3 rounded-lg font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Posting Pet..." : "Post Pet"}
        </button>
      </form>
    </main>
  );
}
