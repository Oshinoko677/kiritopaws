"use client";
import Link from "../components/StoreLink";
import { useEffect, useState } from "react";
import { useApp } from "../providers";
import { apiFetch } from "../lib/api";

export default function Orders() {
  const { user, authReady } = useApp();
  const [orders, setOrders] = useState(null);
  const [placed] = useState(
    () => typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("placed") === "1"
  );
  const [cancelingId, setCancelingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadOrders() {
    try {
      setError("");
      setOrders(await apiFetch("/orders/my"));
    } catch (err) {
      setOrders([]);
      setError(err.message || "Unable to load your orders.");
    }
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch("/orders/my")
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((err) => {
        if (active) {
          setOrders([]);
          setError(err.message || "Unable to load your orders.");
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  async function cancelOrder(id) {
    if (!window.confirm("Cancel this order? Stock will be restored.")) return;

    setCancelingId(id);
    setMessage("");
    setError("");
    try {
      await apiFetch(`/orders/${id}/cancel`, { method: "PUT" });
      setMessage("Order cancelled successfully.");
      await loadOrders();
    } catch (err) {
      const statusMessages = {
        401: "Please log in to cancel this order.",
        403: "You can only cancel your own orders.",
        404: "Order not found.",
        409: err.message || "This order can no longer be cancelled.",
      };
      setError(statusMessages[err.status] || err.message || "Unable to cancel this order.");
    } finally {
      setCancelingId(null);
    }
  }

  if (!authReady) return <main className="p-6 text-black">Loading...</main>;
  if (!user) {
    return (
      <main className="max-w-md mx-auto mt-10 bg-white p-6 rounded-2xl text-black">
        Please <Link href="/login" className="text-purple-700 underline">login</Link> to see your orders.
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 mt-4">
      <h1 className="text-2xl font-bold text-black">My orders</h1>
      {placed && (
        <p className="mt-3 bg-purple-100 text-purple-900 rounded-2xl p-3">
          Order placed. We will contact you to confirm delivery. 🐾
        </p>
      )}
      {message && (
        <p role="status" className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {orders === null && <p className="mt-4 text-gray-500">Loading...</p>}
      {orders && orders.length === 0 && (
        <p className="mt-4 text-gray-500">
          No orders yet. <Link href="/products" className="text-purple-700 underline">Start shopping</Link>
        </p>
      )}
      <div className="mt-4 space-y-3">
        {(orders || []).map((o) => (
          <div key={o.id} className="bg-white rounded-2xl p-4 text-black">
            <div className="flex justify-between flex-wrap gap-2">
              <b>Order #{o.id}</b>
              <span className="text-sm bg-purple-100 text-purple-900 rounded-full px-3 py-0.5">{o.status}</span>
            </div>
            <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()}</p>
            <div className="mt-2 text-sm">
              {o.items.map((i) => (
                <div key={i.productId} className="flex justify-between py-0.5">
                  <span>{i.name} × {i.qty}</span>
                  <span>Rs. {i.price * i.qty}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 font-bold text-right text-purple-700">Total: Rs. {o.total}</p>
            <p className="text-xs text-gray-500">Deliver to: {o.fullName}, {o.phone}, {o.address}</p>
            {["Pending", "Confirmed", "Processing"].includes(o.status) && (
              <button
                type="button"
                onClick={() => cancelOrder(o.id)}
                disabled={cancelingId === o.id}
                className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelingId === o.id ? "Cancelling..." : "Cancel Order"}
              </button>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}