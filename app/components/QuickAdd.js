"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { useApp } from "../providers";
import { useFeedback } from "./Feedback";

export default function QuickAdd({ product }) {
  const { user, addToCart } = useApp();
  const { toast } = useFeedback();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const soldOut = product.stock <= 0;

  async function add() {
    if (!user) { router.push("/login"); return; }
    setBusy(true);
    setError("");
    try {
      await addToCart(product.id, 1);
      toast({ text: "Added to cart", href: "/cart", linkText: "View cart" });
    } catch (err) {
      setError(err.message || "Could not add to cart.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-3 pb-3 sm:px-4 sm:pb-4">
      <button type="button" onClick={add} disabled={busy || soldOut} aria-label={(soldOut ? "Out of stock: " : "Add to cart: ") + product.name} className="store-button store-button-soft w-full">
        {!soldOut && <ShoppingCart size={16} aria-hidden="true" />} {soldOut ? "Out of stock" : "Add to cart"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}
