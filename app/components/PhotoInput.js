"use client";
import { useState } from "react";
import { uploadPhoto } from "../lib/upload";

export default function PhotoInput({ onUpload, onBusy }) {
  const [msg, setMsg] = useState("");

  async function pick(e) {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    setMsg("Uploading...");
    onBusy(true);
    try {
      onUpload(await uploadPhoto(file));
      setMsg("Photo uploaded. Save the form to keep it.");
    } catch (err) {
      setMsg(err.message || "Upload failed.");
      input.value = "";
    } finally {
      onBusy(false);
    }
  }

  return (
    <label className="block text-sm text-gray-700">
      Upload a photo
      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} className="mt-1 block w-full" />
      {msg && <span role="status" className="mt-1 block">{msg}</span>}
    </label>
  );
}
