"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../../providers";
import {
  getAllAdoptionRequests,
  updateAdoptionRequestStatus,
} from "../../lib/adoptionRequests";

const statusStyles = {
  Pending: "bg-amber-100 text-amber-700",
  Approved: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700",
};

export default function AdoptionRequests() {
  const { user, authReady } = useApp();
  const router = useRouter();
  const [requests, setRequests] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (!authReady) return;
    if (!user) return router.push("/login");
    if (user.role !== "Admin") return router.push("/");
  }, [authReady, user, router]);

  async function loadRequests() {
    try {
      setError("");
      setRequests(await getAllAdoptionRequests());
    } catch (err) {
      setRequests([]);
      setError(err.message || "Unable to load adoption requests.");
    }
  }

  useEffect(() => {
    if (user?.role !== "Admin") return;
    let active = true;
    getAllAdoptionRequests()
      .then((data) => {
        if (active) setRequests(data);
      })
      .catch((err) => {
        if (active) {
          setRequests([]);
          setError(err.message || "Unable to load adoption requests.");
        }
      });
    return () => {
      active = false;
    };
  }, [user]);

  const filteredRequests = useMemo(
    () => (requests || []).filter((request) => !filter || request.status === filter),
    [requests, filter]
  );

  async function updateStatus(id, status) {
    setUpdatingId(id);
    setError("");
    try {
      const updated = await updateAdoptionRequestStatus(id, status);
      setRequests((current) =>
        (current || []).map((request) => (request.id === id ? updated : request))
      );
    } catch (err) {
      setError(err.message || `Unable to ${status.toLowerCase()} this request.`);
    } finally {
      setUpdatingId(null);
    }
  }

  if (!authReady || !user || user.role !== "Admin") {
    return <main className="p-6 text-black">Checking access...</main>;
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Adoption Requests</h2>
          <p className="mt-1 text-sm text-slate-500">Review applications and approve or reject requests.</p>
        </div>
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-purple-500"
        >
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      {requests === null && <p className="text-slate-500">Loading adoption requests...</p>}
      {requests && filteredRequests.length === 0 && (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">No adoption requests match this filter.</p>
      )}

      {filteredRequests.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Request</th>
                  <th className="px-5 py-3">Pet</th>
                  <th className="px-5 py-3">Applicant</th>
                  <th className="px-5 py-3">Owner</th>
                  <th className="px-5 py-3">Message</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="align-top hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold">#{request.id}</p>
                      <p className="mt-1 text-xs text-slate-500">{new Date(request.createdAt).toLocaleString()}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {request.petImageUrl ? (
                          <img src={request.petImageUrl} alt={request.petName} className="h-12 w-12 rounded-lg object-cover" />
                        ) : (
                          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-50">🐾</span>
                        )}
                        <div>
                          <p className="font-semibold">{request.petName}</p>
                          <p className="text-xs text-slate-500">{request.petLocation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium">{request.applicantName}</p>
                      <p className="text-xs text-slate-500">{request.applicantEmail}</p>
                    </td>
                    <td className="px-5 py-4">{request.ownerName}</td>
                    <td className="max-w-xs px-5 py-4 text-slate-600">
                      <p className="line-clamp-3 whitespace-pre-line">{request.message}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[request.status] || "bg-slate-100 text-slate-700"}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {request.status === "Pending" ? (
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={updatingId === request.id}
                            onClick={() => updateStatus(request.id, "Approved")}
                            className="rounded-lg bg-emerald-100 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-200 disabled:opacity-50"
                          >
                            {updatingId === request.id ? "Updating..." : "Approve"}
                          </button>
                          <button
                            type="button"
                            disabled={updatingId === request.id}
                            onClick={() => updateStatus(request.id, "Rejected")}
                            className="rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-200 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <p className="text-right text-xs text-slate-500">Reviewed</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
