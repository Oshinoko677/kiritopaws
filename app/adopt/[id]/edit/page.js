"use client";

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
const box = "mt-1 w-full border border-gray-300 rounded-lg px-4 py-3 text-black bg-white";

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
    return <main className="max-w-2xl mx-auto px-4 py-8 text-black">{error || "Loading..."}</main>;
  }
  if (user.id !== ownerId && user.role !== "Admin") {
    return <main className="max-w-2xl mx-auto px-4 py-8 text-black">You can only edit your own pets.</main>;
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <Link href={"/adopt/" + id} className="text-purple-700 hover:underline">Back to pet</Link>
      <h1 className="mt-4 text-3xl font-bold text-gray-900">Edit pet</h1>
      <form onSubmit={save} className="mt-6 bg-white rounded-2xl border p-6 space-y-4 text-sm text-gray-700">
        {FIELDS.map(([k, label]) => (
          <label key={k} className="block">
            {label}
            <input className={box} inputMode={k === "age" ? "decimal" : undefined} value={form[k]} onChange={set(k)} />
          </label>
        ))}
        <PhotoInput value={form.imageUrl} onBusy={setUploading} onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))} />
        <label className="block">
          Pet type
          <select className={box} value={form.type} onChange={set("type")}>
            <option value="">Select pet type</option>
            {PET_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="block">
          Gender
          <select className={box} value={form.gender} onChange={set("gender")}>
            <option value="">Select gender</option>
            <option>Male</option>
            <option>Female</option>
          </select>
        </label>
        <label className="block">
          Story
          <textarea className={box} rows={4} value={form.story} onChange={set("story")} />
        </label>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button disabled={busy || uploading} className="w-full bg-purple-700 text-white py-3 rounded-lg font-semibold disabled:opacity-60">
          {busy ? "Saving..." : "Save changes"}
        </button>
      </form>
    </main>
  );
}
