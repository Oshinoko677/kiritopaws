"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFeedback } from "./Feedback";
import { useApp } from "../providers";

export default function AddToCart({ product }) {
  const { user, addToCart } = useApp();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function add() {
    setMsg("");
    if (!user) { router.push("/login"); return; }
    setBusy(true);
    try {
      await addToCart(Number(product.id), qty);
      toast({ text: "Added to cart", href: "/cart", linkText: "View cart" });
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
        <div className="store-stepper">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
          <span>{qty}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQty(qty + 1)}>+</button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={add} disabled={busy} className="store-button store-button-outline">
          Add to cart
        </button>
        <button type="button" onClick={buyNow} disabled={busy} className="store-button">
          Buy now
        </button>
      </div>
      {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}
    </div>
  );
}