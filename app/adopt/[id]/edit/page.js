"use client";

import Skeleton from "../../../components/Skeleton";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "../../../components/StoreLink";
import PhotoInput from "../../../components/PhotoInput";
import { petsApi } from "../../../lib/pets";
import { isValidAge } from "../../../lib/age.mjs";
import { PET_TYPES } from "../../../lib/constants";
import { useApp } from "../../../providers";

const FIELDS = [
  ["name", "Pet name", true],
  ["breed", "Breed"],
  ["age", "Age (years)"],
  ["location", "Location", true],
  ["health", "Health information"],
  ["contact", "Contact (phone or email)", true],
];
const box = "store-input";

export default function EditPet() {
  const { id } = useParams();
  const router = useRouter();
  const { user, authReady } = useApp();
  const [form, setForm] = useState(null);
  const [ownerId, setOwnerId] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (authReady && !user) router.push("/login");
  }, [authReady, user, router]);

  useEffect(() => {
    if (!user) return;
    petsApi
      .getById(id)
      .then((pet) => {
        if (!pet) return setError("Pet not found.");
        const keys = [...FIELDS.map(([k]) => k), "imageUrl", "type", "gender", "story"];
        setOwnerId(pet.ownerId);
        setForm(Object.fromEntries(keys.map((k) => [k, pet[k] ?? ""])));
      })
      .catch((e) => setError(e.message));
  }, [id, user]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    if (FIELDS.some(([k, , required]) => required && !form[k].trim()) || !form.type) {
      return setError("Fill in the name, type, location and contact.");
    }
    if (!isValidAge(form.age)) {
      return setError("Age must be a number of years, such as 2 or 0.5, or left empty.");
    }
    setBusy(true);
    setError("");
    try {
      await petsApi.update(id, { ...form, age: form.age.trim() });
      router.push("/adopt/" + id);
    } catch (err) {
      setError(err.message || "Could not save your changes.");
      setBusy(false);
    }
  }

  if (!user || !form) {
    return <main className="store-shell store-directory store-narrow">{error || <Skeleton kind="form" />}</main>;
  }
  if (user.id !== ownerId && user.role !== "Admin") {
    return <main className="store-shell store-directory store-narrow">You can only edit your own pets.</main>;
  }

  return (
    <main className="store-shell store-directory store-narrow">
      <Link href={"/adopt/" + id} className="store-text-link store-back">← Back to pet</Link>
      <h1 className="store-page-title">Edit pet</h1>
      <form onSubmit={save} className="mt-6 store-panel p-5 sm:p-6 space-y-5">
        {FIELDS.map(([k, label]) => (
          <label key={k} className="store-label">
            {label}
            <input className={box} inputMode={k === "age" ? "decimal" : undefined} value={form[k]} onChange={set(k)} />
          </label>
        ))}
        <PhotoInput value={form.imageUrl} onBusy={setUploading} onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))} />
        <label className="store-label">
          Pet type
          <select className={box} value={form.type} onChange={set("type")}>
            <option value="">Select pet type</option>
            {PET_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="store-label">
          Gender
          <select className={box} value={form.gender} onChange={set("gender")}>
            <option value="">Select gender</option>
            <option>Male</option>
            <option>Female</option>
          </select>
        </label>
        <label className="store-label">
          Story
          <textarea className={box} rows={4} value={form.story} onChange={set("story")} />
        </label>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button disabled={busy || uploading} className="store-button w-full">
          {busy ? "Saving..." : "Save changes"}
        </button>
      </form>
    </main>
  );
}
