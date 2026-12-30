"use client";
import Skeleton from "../components/Skeleton";
import Link from "../components/StoreLink";
import Reveal from "../components/Reveal";
import StoreMessage from "../components/StoreMessage";
import { ClipboardList } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFeedback } from "../components/Feedback";
import PaymentBadge from "../components/PaymentBadge";
import OrderProgress from "../components/OrderProgress";
import { rupees } from "../lib/pricing.mjs";
import { useApp } from "../providers";
import { cancelOrder, fetchMyOrders } from "../lib/orders";
import { checkPayment, ONLINE, payOnline } from "../lib/payments";

const PAYMENT_MESSAGES = {
  paid: ["Payment received. Thank you! We will contact you to confirm delivery.", "border-green-200 bg-green-50 text-green-700"],
  pending: ["Your payment is still being confirmed. Check back here in a few minutes before you pay again.", "border-amber-200 bg-amber-50 text-amber-800"],
  failed: ["Your order is saved, but it isn’t paid yet. Select “Pay now” on the order to try again.", "border-amber-200 bg-amber-50 text-amber-800"],
};
const WEEK = 7 * 24 * 60 * 60 * 1000;
const waiting = (o) => ONLINE.includes(o.paymentMethod) && o.paymentStatus === "Unpaid" && Date.now() - new Date(o.createdAt) < WEEK;

// Someone may pay and close the payment page before it sends them back, so ask about unpaid orders
async function loadCheckedOrders(show) {
  const orders = await fetchMyOrders();
  show(orders);
  const states = await Promise.all(orders.filter(waiting).slice(0, 5).map((o) => checkPayment(o.id).catch(() => "pending")));
  if (states.includes("paid")) show(await fetchMyOrders());
}

export default function Orders() {
  const { user, authReady } = useApp();
  const { confirm } = useFeedback();
  const [orders, setOrders] = useState(null);
  const params = useSearchParams();
  const placed = params.get("placed") === "1";
  const payment = PAYMENT_MESSAGES[params.get("payment")];
  const [payingId, setPayingId] = useState(null);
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
    loadCheckedOrders((data) => {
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
      text: orders.find((o) => o.id === id)?.paymentStatus === "Paid"
        ? "We will stop preparing it and refund your payment. You can’t undo this."
        : "We will stop preparing it. You can’t undo this.",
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

  async function handlePay(id) {
    setPayingId(id);
    setMessage("");
    setError("");
    try {
      if ((await payOnline(id)) === "leaving") return;
      setMessage("This order is already paid.");
      await loadOrders();
    } catch (err) {
      setError(err.message);
    }
    setPayingId(null);
  }

  if (!authReady) return <main className="store-shell store-directory store-narrow"><Skeleton kind="list" /></main>;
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
      {payment && <p role="status" className={`mt-3 rounded-xl border p-3 text-sm ${payment[1]}`}>{payment[0]}</p>}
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
      {orders === null && <Skeleton kind="list" />}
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
              <span className="flex flex-wrap gap-2">
                <PaymentBadge order={o} />
                <span className="text-sm bg-purple-100 text-purple-900 rounded-full px-3 py-0.5">{o.status}</span>
              </span>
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
            <div className="flex flex-wrap gap-3">
            {ONLINE.includes(o.paymentMethod) && o.paymentStatus === "Unpaid" && o.status !== "Cancelled" && (
              <button type="button" onClick={() => handlePay(o.id)} disabled={payingId !== null} className="store-button mt-4">
                {payingId === o.id ? "Opening..." : `Pay now with ${o.paymentMethod}`}
              </button>
            )}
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
          </div>
        ))}
      </Reveal>}
    </main>
  );
}