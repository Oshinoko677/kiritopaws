"use client";
import Skeleton from "../components/Skeleton";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../providers";
import { getAdminStats } from "../lib/admin";

export default function AdminHome() {
  const { user, authReady } = useApp();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!authReady) return;
    if (!user) return router.push("/login");
    if (user.role !== "Admin") return router.push("/");
  }, [authReady, user, router]);

  useEffect(() => {
    if (!user || user.role !== "Admin") return;
    getAdminStats()
      .then(setStats)
      .catch((e) => setMsg(e.message));
  }, [user]);

  if (!authReady || !user || user.role !== "Admin") {
    return <Skeleton kind="rows" label="Checking access" />;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Dashboard overview</h2>
        <p className="mt-1 text-sm text-slate-500">Live store performance from the backend.</p>
      </div>
      {msg && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      {stats === null && <Skeleton kind="rows" label="Loading dashboard" />}

      {stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card label="Total Orders" value={stats.totalOrders} accent="purple" />
            <Card label="Total Revenue" value={"Rs. " + Number(stats.totalRevenue).toLocaleString()} accent="green" />
            <Card label="Registered Users" value={stats.totalUsers} accent="blue" />
            <Card label="Total Products" value={stats.totalProducts} accent="amber" />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Card label="Pets available" value={stats.availablePets ?? "-"} accent="purple" />
            <Card label="Pets adopted" value={stats.adoptedPets ?? "-"} accent="green" />
            <Card label="Pending adoption requests" value={stats.pendingRequests ?? "-"} accent="amber" />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <h3 className="font-bold text-slate-900">Recent orders</h3>
                  <p className="text-xs text-slate-500">Latest 5 orders</p>
                </div>
                <Link href="/admin/orders" className="text-sm font-medium text-purple-700 hover:underline">View all</Link>
              </div>
              {stats.recentOrders.length === 0 ? (
                <p className="p-5 text-sm text-slate-500">No orders yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Order</th>
                        <th className="px-5 py-3">Customer</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stats.recentOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-semibold">#{o.id}</td>
                          <td className="px-5 py-3">{o.fullName}</td>
                          <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                          <td className="px-5 py-3 text-right font-semibold text-slate-900">Rs. {Number(o.total).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">Quick navigation</h3>
              <div className="mt-4 space-y-2">
                <QuickLink href="/admin/orders" label="Manage orders" />
                <QuickLink href="/admin/products" label="Manage products" />
                <QuickLink href="/admin/pets" label="Manage pets" />
                <QuickLink href="/admin/users" label="Manage users" />
              </div>
              <div className="mt-5 rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase text-slate-500">Pending orders</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{stats.pendingOrders}</p>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function Card({ label, value, accent }) {
  const accents = {
    purple: "bg-purple-100 text-purple-700",
    green: "bg-emerald-100 text-emerald-700",
    blue: "bg-blue-100 text-blue-700",
    amber: "bg-amber-100 text-amber-700",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${accents[accent]}`}>●</div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function QuickLink({ href, label }) {
  return (
    <Link href={href} className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:border-purple-300 hover:bg-purple-50">
      {label}<span aria-hidden="true">→</span>
    </Link>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-100 text-amber-700",
    Confirmed: "bg-sky-100 text-sky-700",
    Processing: "bg-indigo-100 text-indigo-700",
    Paid: "bg-blue-100 text-blue-700",
    Shipped: "bg-purple-100 text-purple-700",
    Delivered: "bg-emerald-100 text-emerald-700",
    Cancelled: "bg-red-100 text-red-700",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[status] || "bg-slate-100 text-slate-700"}`}>{status}</span>;
}