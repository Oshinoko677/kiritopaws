"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../../providers";
import { apiFetch, fetchUsersPage } from "../../lib/api";
import { ADMIN_PAGE_SIZE } from "../../lib/paging.mjs";
import Pagination from "../../components/Pagination";

const ROLES = ["Customer", "Admin"];

export default function AdminUsers() {
  const { user, authReady } = useApp();
  const router = useRouter();
  const [users, setUsers] = useState(null);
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
    fetchUsersPage(page)
      .then((data) => {
        if (!active) return;
        setUsers(data.users);
        setTotal(data.total);
      })
      .catch((e) => {
        if (!active) return;
        setUsers([]);
        setMsg(e.message);
      });
    return () => {
      active = false;
    };
  }, [user, page]);

  async function changeRole(id, role) {
    setMsg("");
    try {
      await apiFetch(`/auth/users/${id}/role`, {
        method: "PUT",
        body: JSON.stringify({ role }),
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    } catch (e) {
      setMsg(e.message);
    }
  }

  if (!authReady || !user || user.role !== "Admin") {
    return <main className="p-6 text-black">Checking access...</main>;
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Users</h2>
        <p className="mt-1 text-sm text-slate-500">Manage registered account roles.</p>
      </div>
      {msg && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
      {users === null && <p className="text-gray-500">Loading...</p>}
      {users && users.length === 0 && <p className="text-gray-500">No users.</p>}

      {users && users.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(users || []).map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-900">{u.ownerName || "(no name)"}</td>
                    <td className="px-5 py-4 text-slate-600">{u.email}</td>
                    <td className="px-5 py-4">
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500"
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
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