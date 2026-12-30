"use client";
import Link from "../components/StoreLink";
import StoreMessage from "../components/StoreMessage";
import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { rupees } from "../lib/pricing.mjs";
import { useApp } from "../providers";
import { checkout } from "../lib/cart";
import { isValidPhone } from "../lib/phone.mjs";

export default function Checkout() {
  const { user, authReady, selectedItems, cartTotal, refreshCart, refreshPrices } = useApp();
  const router = useRouter();
  const [f, setF] = useState({ name: "", phone: "", address: "" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user?.id) refreshPrices();
  }, [user?.id, refreshPrices]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const box = "store-input";

  if (!authReady) return <main className="store-shell store-directory store-narrow">Loading...</main>;

  if (!user) {
    return (
      <StoreMessage Icon={ShoppingCart} title="Log in to place your order" actions={<Link href="/login" className="store-button">Log in</Link>} />
    );
  }

  if (selectedItems.length === 0) {
    return (
      <StoreMessage
        Icon={ShoppingCart}
        title="No items selected"
        actions={<>
          <Link href="/cart" className="store-button">Go to your cart</Link>
          <Link href="/products" className="store-button store-button-outline">Keep shopping</Link>
        </>}
      />
    );
  }

  async function placeOrder() {
    if (!f.name.trim() || !f.phone.trim() || !f.address.trim()) {
      setMsg("Please fill in your name, phone and address.");
      return;
    }
    if (!isValidPhone(f.phone)) {
      setMsg("Enter a valid phone number.");
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      await checkout({
        fullName: f.name.trim(),
        phone: f.phone.trim(),
        address: f.address.trim(),
        shownTotal: cartTotal,
      });
      await refreshCart();
      router.push("/orders?placed=1");
    } catch (e) {
      setMsg(e.message || "Checkout failed.");
      await refreshCart(); // show any new prices
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="store-shell store-directory max-w-5xl grid md:grid-cols-2 gap-5">
      <section className="store-panel p-5 sm:p-6">
        <h1 className="store-panel-title mb-4">Delivery details</h1>
        <label className="store-label mb-4">Full name
          <input className={box} autoComplete="name" maxLength={100} value={f.name} onChange={set("name")} />
        </label>
        <label className="store-label mb-4">Phone number
          <input className={box} type="tel" autoComplete="tel" maxLength={20} value={f.phone} onChange={set("phone")} />
        </label>
        <label className="store-label mb-4">Delivery address
          <textarea className={box} rows={3} autoComplete="street-address" maxLength={500} value={f.address} onChange={set("address")} />
        </label>
        <p className="text-sm text-gray-500 mb-3">Payment: cash on delivery</p>
        <button
          onClick={placeOrder}
          disabled={busy}
          className="store-button w-full"
        >
          {busy ? "Placing order..." : "Place order"}
        </button>
        {msg && <p role="alert" className="mt-3 text-sm text-red-700">{msg}</p>}
      </section>
      <section className="store-panel p-5 sm:p-6 h-fit">
        <h2 className="store-panel-title mb-3">Order summary</h2>
        {selectedItems.map((i) => (
          <div key={i.productId} className="flex justify-between text-sm  py-1">
            <span>{i.name} × {i.qty}</span>
            <span>{rupees(i.price * i.qty)}</span>
          </div>
        ))}
        <div className="border-t border-purple-100 mt-3 pt-3 flex justify-between font-bold ">
          <span>Total</span>
          <span className="text-purple-700">{rupees(cartTotal)}</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">We check prices again when you place the order.</p>
      </section>
    </main>
  );
}