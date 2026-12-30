"use client";
import Link from "../components/StoreLink";
import Reveal from "../components/Reveal";
import StoreMessage from "../components/StoreMessage";
import { ClipboardList } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFeedback } from "../components/Feedback";
import OrderProgress from "../components/OrderProgress";
import { rupees } from "../lib/pricing.mjs";
import { useApp } from "../providers";
import { cancelOrder, fetchMyOrders } from "../lib/orders";

export default function Orders() {
  const { user, authReady } = useApp();
  const { confirm } = useFeedback();
  const [orders, setOrders] = useState(null);
  const placed = useSearchParams().get("placed") === "1";
  const [cancelingId, setCancelingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadOrders() {
    try {
      setError("");
      setOrders(await fetchMyOrders());
    } catch (err) {
      setOrders([]);
      setError(err.message || "Unable to load your orders.");
    }
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchMyOrders()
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

  async function handleCancel(id) {
    const sure = await confirm({
      title: `Cancel order #${id}?`,
      text: "We will stop preparing it. You can’t undo this.",
      action: "Cancel order",
      cancel: "Keep order",
    });
    if (!sure) return;

    setCancelingId(id);
    setMessage("");
    setError("");
    try {
      await cancelOrder(id);
      setMessage("Order cancelled.");
      await loadOrders();
    } catch (err) {
      setError(err.message || "Unable to cancel this order.");
    } finally {
      setCancelingId(null);
    }
  }

  if (!authReady) return <main className="store-shell store-directory store-narrow">Loading...</main>;
  if (!user) {
    return (
      <StoreMessage Icon={ClipboardList} title="Log in to see your orders" actions={<Link href="/login" className="store-button">Log in</Link>} />
    );
  }

  return (
    <main className="store-shell store-directory store-narrow">
      <h1 className="store-page-title">My orders</h1>
      {placed && (
        <p className="mt-3 bg-purple-100 text-purple-900 rounded-2xl p-3">
          Order placed. We will contact you to confirm delivery.
        </p>
      )}
      {message && (
        <p role="status" className="mt-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {orders === null && <p className="mt-4 text-gray-500">Loading...</p>}
      {orders && orders.length === 0 && (
        <p className="mt-4 text-gray-500">
          No orders yet. <Link href="/products" className="text-purple-700 underline">Start shopping</Link>
        </p>
      )}
      {orders?.length > 0 && <Reveal className="mt-6 space-y-4" perItem>
        {orders.map((o) => (
          <div key={o.id} className="store-panel p-5">
            <div className="flex justify-between flex-wrap gap-2">
              <b>Order #{o.id}</b>
              <span className="text-sm bg-purple-100 text-purple-900 rounded-full px-3 py-0.5">{o.status}</span>
            </div>
            <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()}</p>
            <OrderProgress status={o.status} />
            <div className="mt-4 text-sm">
              {o.items.map((i) => (
                <div key={i.productId} className="flex justify-between py-0.5">
                  <span>{i.name} × {i.qty}</span>
                  <span>{rupees(i.price * i.qty)}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 font-bold text-right text-purple-700">Total: {rupees(o.total)}</p>
            <p className="text-xs text-gray-500">Deliver to: {o.fullName}, {o.phone}, {o.address}</p>
            {["Pending", "Confirmed", "Processing"].includes(o.status) && (
              <button
                type="button"
                onClick={() => handleCancel(o.id)}
                disabled={cancelingId === o.id}
                className="store-button store-button-danger mt-4"
              >
                {cancelingId === o.id ? "Cancelling..." : "Cancel order"}
              </button>
            )}
          </div>
        ))}
      </Reveal>}
    </main>
  );
}