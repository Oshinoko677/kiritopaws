"use client";
import { useState } from "react";
import { uploadPhoto } from "../lib/upload";
import SafeImage from "./SafeImage";

// One photo field: preview, upload (or drop a file), remove, or paste a link instead
export default function PhotoInput({ value, onChange, onBusy, error }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function upload(file) {
    if (!file || busy) return;
    setStatus("");
    setBusy(true);
    onBusy(true);
    try {
      onChange(await uploadPhoto(file));
      setShowLink(false);
      setStatus("Uploaded. Save the form to keep it.");
    } catch (err) {
      setStatus(err.message || "Upload failed.");
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }

  function pick(e) {
    upload(e.target.files[0]);
    e.target.value = ""; // lets the same file be picked again
  }

  function drop(e) {
    e.preventDefault();
    setDragging(false);
    upload(e.dataTransfer.files[0]);
  }

  // Half-typed links are not requested
  const preview = /^(https?:\/\/[^/]+\/|\/|images\/)/i.test(value) ? value : "";
  const linkOpen = showLink || Boolean(error);
  const textButton = "text-sm text-purple-700 underline";

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-gray-700">Photo</legend>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={"flex items-center gap-4 rounded-xl border border-dashed p-3 " + (dragging ? "border-purple-600 bg-purple-100" : "border-purple-300 bg-purple-50/50")}
      >
        <SafeImage key={preview} src={preview} alt="Selected photo" className="h-24 w-24 shrink-0 rounded-lg" fit="contain" sizes="96px" emojiClass="text-3xl" emoji="📷" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="cursor-pointer rounded-full bg-purple-700 px-4 py-2 text-sm font-medium text-white focus-within:ring-2 focus-within:ring-purple-400 focus-within:ring-offset-2">
              {busy ? "Uploading..." : value ? "Change photo" : "Upload photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} disabled={busy} className="sr-only" />
            </label>
            {value && !busy && (
              <button type="button" onClick={() => { onChange(""); setStatus(""); }} className="text-sm text-red-700 underline">
                Remove
              </button>
            )}
          </div>
          <p role="status" className="mt-2 text-xs text-gray-500">
            {status || "Or drop an image here. JPG, PNG, WebP or GIF."}
          </p>
          <button type="button" onClick={() => setShowLink(!linkOpen)} aria-expanded={linkOpen} className={"mt-1 " + textButton}>
            {linkOpen ? "Hide link" : "Use an image link instead"}
          </button>
        </div>
      </div>
      {linkOpen && (
        <input
          name="imageUrl"
          aria-label="Image link"
          aria-invalid={Boolean(error)}
          placeholder="https://example.com/photo.jpg"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={"mt-2 w-full rounded-lg border bg-white px-3 py-2 text-sm text-black outline-none focus:border-purple-500 " + (error ? "border-red-500" : "border-gray-300")}
        />
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </fieldset>
  );
}
