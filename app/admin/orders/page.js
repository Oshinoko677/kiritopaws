"use client";
import Skeleton from "../../components/Skeleton";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../../providers";
import { fetchOrder, fetchOrdersPage, markRefunded, setOrderStatus } from "../../lib/orders";
import { checkPayment, ONLINE } from "../../lib/payments";
import PaymentBadge from "../../components/PaymentBadge";
import { ADMIN_PAGE_SIZE } from "../../lib/paging.mjs";
import Pagination from "../../components/Pagination";

const STATUSES = ["Pending", "Confirmed", "Processing", "Paid", "Shipped", "Delivered", "Cancelled"];

export default function AdminOrders() {
  const { user, authReady } = useApp();
  const router = useRouter();
  const [orders, setOrders] = useState(null);
  const [msg, setMsg] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!authReady) return;
    if (!user) return router.push("/login");
    if (user.role !== "Admin") return router.push("/");
  }, [authReady, user, router]);

  useEffect(() => {
    if (!user || user.role !== "Admin") return;
    let active = true;
    fetchOrdersPage(page)
      .then((data) => {
        if (!active) return;
        setOrders(data.orders);
        setTotal(data.total);
      })
      .catch((e) => {
        if (!active) return;
        setOrders([]);
        setMsg(e.message);
      });
    return () => {
      active = false;
    };
  }, [user, page]);

  const updateStatus = (id, status) => change(id, () => setOrderStatus(id, status));
  const recheck = (id) => change(id, async () => {
    const state = await checkPayment(id);
    if (state !== "paid") setMsg(`No completed payment found for order #${id}.`);
    return fetchOrder(id);
  });

  async function change(id, action) {
    setMsg("");
    try {
      const updated = await action();
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    } catch (e) {
      setMsg(e.message);
    }
  }

  if (!authReady || !user || user.role !== "Admin") {
    return <Skeleton kind="rows" label="Checking access" />;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Orders</h2>
        <p className="mt-1 text-sm text-slate-500">Review customer orders and update fulfillment status.</p>
      </div>
      {msg && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      {orders === null && <Skeleton kind="rows" label="Loading orders" />}
      {orders && orders.length === 0 && <p className="text-gray-500">No orders yet.</p>}

      {orders && orders.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(orders || []).map((o) => (
                  <tr key={o.id} className="align-top hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">#{o.id}</p>
                      <p className="mt-1 text-xs text-slate-500">{new Date(o.createdAt).toLocaleString()}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium">{o.fullName}</p>
                      <p className="mt-1 text-xs text-slate-500">{o.phone}</p>
                      <p className="text-xs text-slate-500">{o.address}</p>
                    </td>
                    <td className="px-5 py-4">
                      {(o.items || []).map((i) => (
                        <p key={i.productId} className="text-xs text-slate-600">{i.name} × {i.qty}</p>
                      ))}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={o.status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500"
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <div className="mt-2 flex flex-col items-start gap-1 text-xs">
                        <PaymentBadge order={o} />
                        {o.paymentRef && <span className="text-slate-500">Ref: {o.paymentRef}</span>}
                        {ONLINE.includes(o.paymentMethod) && o.paymentStatus === "Unpaid" && (
                          <button type="button" onClick={() => recheck(o.id)} className="text-purple-700 underline">Check payment</button>
                        )}
                        {o.paymentStatus === "Refund due" && (
                          <button type="button" onClick={() => change(o.id, () => markRefunded(o.id))} className="text-purple-700 underline">Mark as refunded</button>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-slate-900">Rs. {Number(o.total).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <Pagination page={page} total={total} size={ADMIN_PAGE_SIZE} onPage={setPage} />
    </div>
  );
}