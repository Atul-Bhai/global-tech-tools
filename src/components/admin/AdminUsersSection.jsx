import React, { useState, useEffect, useCallback } from "react";
import { Search, Shield, UserCheck, UserX, Download } from "lucide-react";
import { adminRequest, downloadCsv } from "../../services/adminApi";

const ROLES = ["user", "support", "editor", "admin", "super_admin"];

export default function AdminUsersSection({ currentAdmin }) {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "25",
      });
      if (search.trim()) params.set("search", search.trim());
      if (roleFilter) params.set("role", roleFilter);
      if (statusFilter) params.set("status", statusFilter);

      const res = await adminRequest(`/api/admin/users?${params.toString()}`);
      setUsers(res.data || []);
      setMeta(res.meta || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      setError(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleStatusChange = async (user, nextStatus) => {
    if (
      !window.confirm(
        `Change status of "${user.email}" to "${nextStatus}"?`
      )
    ) {
      return;
    }
    try {
      await adminRequest(`/api/admin/users/${user._id}`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      await loadUsers();
    } catch (err) {
      alert(err.message || "Could not update user status.");
    }
  };

  const handleRoleChange = async (user, nextRole) => {
    if (nextRole === user.role) return;
    if (
      !window.confirm(
        `Assign role "${nextRole}" to "${user.email}"?`
      )
    ) {
      return;
    }
    try {
      await adminRequest(`/api/admin/users/${user._id}`, {
        method: "PATCH",
        body: { role: nextRole },
      });
      await loadUsers();
    } catch (err) {
      alert(err.message || "Could not update user role.");
    }
  };

  const handleExportCsv = async () => {
    try {
      const csv = await adminRequest("/api/admin/users?export=csv");
      downloadCsv(csv, "gtt-users-export.csv");
    } catch (err) {
      alert(err.message || "User export failed.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search name or email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs border border-slate-700/60 bg-white dark:bg-[#0c1528] outline-none focus:border-cyan-400"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value);
            }}
            className="px-3 py-2 rounded-xl text-xs border border-slate-700/60 bg-white dark:bg-[#0c1528]"
          >
            <option value="">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="px-3 py-2 rounded-xl text-xs border border-slate-700/60 bg-white dark:bg-[#0c1528]"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-700/60 hover:bg-blue-500/10"
        >
          <Download className="w-3.5 h-3.5 text-cyan-400" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1528] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading users...</div>
        ) : error ? (
          <div className="p-8 text-center text-xs text-orange-400">{error}</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No users found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/60 text-slate-400">
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Joined</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {users.map((u) => {
                  const isSelf = currentAdmin?.id === u._id || currentAdmin?._id === u._id;
                  return (
                    <tr key={u._id} className="hover:bg-blue-500/5">
                      <td className="py-3 px-4">
                        <p className="font-semibold">{u.name || "Unnamed User"}</p>
                        <p className="text-[11px] text-slate-400">{u.email}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-purple-400" />
                          <select
                            disabled={isSelf}
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className="px-2 py-1 rounded-lg text-xs border border-slate-700/60 bg-[#070d1b] text-slate-100 disabled:opacity-50"
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full font-medium ${
                            u.status === "active"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-orange-500/15 text-orange-400"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {!isSelf && u.role !== "super_admin" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(
                                u,
                                u.status === "active" ? "suspended" : "active"
                              )
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                              u.status === "active"
                                ? "border-orange-500/40 text-orange-400 hover:bg-orange-500/10"
                                : "border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
                            }`}
                          >
                            {u.status === "active" ? (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                <span>Suspend</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Activate</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800/50 text-xs text-slate-400">
          <span>Total Users: {meta.total || 0}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-700/60 disabled:opacity-40"
            >
              Prev
            </button>
            <span>
              Page {meta.page || 1} of {meta.pages || 1}
            </span>
            <button
              type="button"
              disabled={page >= (meta.pages || 1)}
              onClick={() => setPage((p) => p + 1)}
              className="px-2.5 py-1 rounded-lg border border-slate-700/60 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}