"use client";
import Link from "../components/StoreLink";
import SafeImage from "../components/SafeImage";
import { useEffect, useState } from "react";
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
      <main className="max-w-3xl mx-auto px-4 mt-8 text-center text-black">
        <p className="text-5xl">🛒</p>
        <h1 className="text-xl font-bold mt-2">Your cart is empty</h1>
        <Link href="/products" className="inline-block mt-4 bg-purple-700 text-white px-6 py-2 rounded-full">
          Start shopping
        </Link>
      </main>
    );
  }

  const count = selectedItems.length;
  const tick = "h-5 w-5 shrink-0 accent-purple-700";

  return (
    <main className="max-w-3xl mx-auto px-4 mt-4">
      <h1 className="text-2xl font-bold text-black">Your cart</h1>
      {msg && <p role="alert" className="mt-2 text-sm text-red-600">{msg}</p>}
      <div className="mt-3 bg-white rounded-2xl divide-y divide-purple-100">
        <label className="p-3 flex gap-3 items-center text-sm text-black">
          <input type="checkbox" className={tick} checked={count === cartItems.length} onChange={(e) => selectItem(null, e.target.checked)} />
          Select all
        </label>
        {cartItems.map((i) => (
          <div key={i.productId} className="p-3 flex gap-3 items-center">
            <input type="checkbox" className={tick} aria-label={"Select " + i.name} checked={isSelected(i)} onChange={(e) => selectItem(i.productId, e.target.checked)} />
            <SafeImage src={i.imageUrl} alt={i.name} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0" fit="contain" sizes="80px" emojiClass="text-3xl" />
            <div className="flex-1 min-w-0">
              <Link href={"/products/" + i.productId} className="text-black font-medium line-clamp-2">{i.name}</Link>
              <p className="text-purple-700 font-bold">Rs. {i.price}</p>
              <div className="mt-1 flex items-center gap-3">
                <div className="flex items-center bg-purple-50 rounded-full">
                  <button onClick={() => changeQty(i.productId, i.qty - 1)} className="w-8 h-8 text-purple-900">−</button>
                  <span className="w-7 text-center text-black text-sm">{i.qty}</span>
                  <button onClick={() => changeQty(i.productId, i.qty + 1)} className="w-8 h-8 text-purple-900">+</button>
                </div>
                <button onClick={() => removeFromCart(i.productId)} className="text-sm text-gray-500 underline">Remove</button>
              </div>
            </div>
            <p className="font-semibold text-black hidden sm:block">Rs. {i.price * i.qty}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 bg-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-black text-lg">Total ({count} of {cartItems.length} selected): <b className="text-purple-700">Rs. {cartTotal}</b></p>
        {count > 0 ? (
          <Link href="/checkout" className="bg-purple-700 text-white px-6 py-2.5 rounded-full font-medium">
            Checkout
          </Link>
        ) : (
          <button type="button" disabled className="bg-purple-700 text-white px-6 py-2.5 rounded-full font-medium opacity-60">
            Select items to check out
          </button>
        )}
      </div>
    </main>
  );
}