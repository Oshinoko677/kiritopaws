"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../providers";

export default function AddToCart({ product }) {
  const { user, addToCart } = useApp();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function add() {
    setMsg("");
    if (!user) { router.push("/login"); return; }
    setBusy(true);
    try {
      await addToCart(Number(product.id), qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (e) {
      setMsg(e.message || "Could not add to cart.");
    } finally {
      setBusy(false);
    }
  }

  async function buyNow() {
    setMsg("");
    if (!user) { router.push("/login"); return; }
    setBusy(true);
    try {
      await addToCart(Number(product.id), qty);
      router.push("/cart");
    } catch (e) {
      setMsg(e.message || "Could not add to cart.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-5">
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">Quantity</span>
        <div className="flex items-center bg-purple-50 rounded-full">
          <button data-motion="control" onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 text-lg text-purple-900">−</button>
          <span className="w-8 text-center text-black">{qty}</span>
          <button data-motion="control" onClick={() => setQty(qty + 1)} className="w-9 h-9 text-lg text-purple-900">+</button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button data-motion="control" onClick={add} disabled={busy} className="bg-purple-100 text-purple-900 px-6 py-2.5 rounded-full font-medium disabled:opacity-60">
          {added ? "Added to cart ✓" : "Add to cart"}
        </button>
        <button data-motion="control" onClick={buyNow} disabled={busy} className="bg-purple-700 text-white px-6 py-2.5 rounded-full font-medium disabled:opacity-60">
          Buy now
        </button>
      </div>
      {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}
    </div>
  );
}