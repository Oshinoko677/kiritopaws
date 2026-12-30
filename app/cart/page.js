"use client";
import Link from "../components/StoreLink";
import StoreMessage from "../components/StoreMessage";
import { ShoppingCart } from "lucide-react";
import SafeImage from "../components/SafeImage";
import { useEffect, useState } from "react";
import { rupees } from "../lib/pricing.mjs";
import { useApp } from "../providers";
import { isSelected } from "../lib/cartItems.mjs";

export default function Cart() {
  const { user, cartItems, selectedItems, cartTotal, selectItem, setQty, removeFromCart, refreshPrices } = useApp();
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (user?.id) refreshPrices();
  }, [user?.id, refreshPrices]);

  async function changeQty(id, qty) {
    setMsg("");
    try {
      await setQty(id, qty);
    } catch (e) {
      setMsg(e.message);
    }
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <StoreMessage Icon={ShoppingCart} title="Your cart is empty" actions={<Link href="/products" className="store-button">Start shopping</Link>} />
    );
  }

  const count = selectedItems.length;
  const tick = "h-5 w-5 shrink-0 accent-purple-700";

  return (
    <main className="store-shell store-directory store-narrow">
      <h1 className="store-page-title">Your cart</h1>
      {msg && <p role="alert" className="mt-2 text-sm text-red-600">{msg}</p>}
      <div className="store-panel mt-6 divide-y divide-purple-100">
        <label className="p-3 flex gap-3 items-center text-sm">
          <input type="checkbox" className={tick} checked={count === cartItems.length} onChange={(e) => selectItem(null, e.target.checked)} />
          Select all
        </label>
        {cartItems.map((i) => (
          <div key={i.productId} className="p-3 flex gap-3 items-center">
            <input type="checkbox" className={tick} aria-label={"Select " + i.name} checked={isSelected(i)} onChange={(e) => selectItem(i.productId, e.target.checked)} />
            <SafeImage src={i.imageUrl} alt={i.name} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0" fit="contain" sizes="80px" emojiClass="text-3xl" />
            <div className="flex-1 min-w-0">
              <Link href={"/products/" + i.productId} className="font-medium line-clamp-2">{i.name}</Link>
              <p className="text-purple-700 font-bold">{rupees(i.price)}</p>
              <div className="mt-1 flex items-center gap-3">
                <div className="store-stepper">
                  <button type="button" aria-label={"Decrease quantity of " + i.name} onClick={() => changeQty(i.productId, i.qty - 1)}>−</button>
                  <span>{i.qty}</span>
                  <button type="button" aria-label={"Increase quantity of " + i.name} onClick={() => changeQty(i.productId, i.qty + 1)}>+</button>
                </div>
                <button type="button" onClick={() => removeFromCart(i.productId)} className="text-sm text-gray-500 underline">Remove</button>
              </div>
            </div>
            <p className="font-semibold hidden sm:block">{rupees(i.price * i.qty)}</p>
          </div>
        ))}
      </div>
      <div className="store-panel mt-4 p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg">Total ({count} of {cartItems.length} selected): <b className="text-purple-700">{rupees(cartTotal)}</b></p>
        {count > 0 ? (
          <Link href="/checkout" className="store-button">
            Checkout
          </Link>
        ) : (
          <button type="button" disabled className="store-button">
            Select items to check out
          </button>
        )}
      </div>
    </main>
  );
}