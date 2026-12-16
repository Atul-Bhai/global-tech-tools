import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Star,
  Eye,
  EyeOff,
  Download,
  X,
} from "lucide-react";
import { adminRequest, downloadCsv } from "../../services/adminApi";

export default function AdminToolsSection() {
  const [tools, setTools] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingTool, setEditingTool] = useState(null);
  const [form, setForm] = useState({
    nameEn: "",
    nameHi: "",
    slug: "",
    categorySlug: "",
    shortDescriptionEn: "",
    icon: "Wrench",
    isFeatured: false,
    isPopular: false,
    isPublished: true,
    status: "active",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (search.trim()) params.set("search", search.trim());
      if (categoryFilter) params.set("category", categoryFilter);
      if (statusFilter) params.set("status", statusFilter);

      const [toolsRes, catsRes] = await Promise.all([
        adminRequest(`/api/tools/admin/all?${params.toString()}`),
        adminRequest("/api/categories/admin/all"),
      ]);

      setTools(toolsRes.data || []);
      setMeta(toolsRes.meta || { page: 1, pages: 1, total: 0 });
      setCategories(catsRes.data || []);
    } catch (err) {
      setError(err.message || "Failed to load tools.");
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingTool(null);
    setForm({
      nameEn: "",
      nameHi: "",
      slug: "",
      categorySlug: categories[0]?.slug || "",
      shortDescriptionEn: "",
      icon: "Wrench",
      isFeatured: false,
      isPopular: false,
      isPublished: true,
      status: "active",
    });
    setModalOpen(true);
  };

  const openEditModal = (tool) => {
    setEditingTool(tool);
    setForm({
      nameEn: tool.name?.en || "",
      nameHi: tool.name?.hi || "",
      slug: tool.slug || "",
      categorySlug: tool.categorySlug || "",
      shortDescriptionEn: tool.shortDescription?.en || "",
      icon: tool.icon || "Wrench",
      isFeatured: Boolean(tool.isFeatured),
      isPopular: Boolean(tool.isPopular),
      isPublished: Boolean(tool.isPublished),
      status: tool.status || "active",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: { en: form.nameEn, hi: form.nameHi },
        slug: form.slug,
        categorySlug: form.categorySlug,
        shortDescription: { en: form.shortDescriptionEn },
        icon: form.icon,
        isFeatured: form.isFeatured,
        isPopular: form.isPopular,
        isPublished: form.isPublished,
        status: form.status,
      };

      if (editingTool) {
        await adminRequest(`/api/tools/${editingTool._id}`, {
          method: "PUT",
          body: payload,
        });
      } else {
        await adminRequest("/api/tools", {
          method: "POST",
          body: payload,
        });
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      alert(err.message || "Could not save tool.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (tool, patch) => {
    try {
      await adminRequest(`/api/tools/${tool._id}`, {
        method: "PUT",
        body: patch,
      });
      await loadData();
    } catch (err) {
      alert(err.message || "Update failed.");
    }
  };

  const handleSafeDelete = async (tool) => {
    if (!window.confirm(`Archive/delete tool "${tool.name?.en || tool.slug}"?`)) {
      return;
    }
    try {
      await adminRequest(`/api/tools/${tool._id}`, { method: "DELETE" });
      await loadData();
    } catch (err) {
      alert(err.message || "Delete failed.");
    }
  };

  const handleExportCsv = async () => {
    try {
      const csv = await adminRequest("/api/tools/admin/all?export=csv");
      downloadCsv(csv, "gtt-tools-export.csv");
    } catch (err) {
      alert(err.message || "CSV export failed.");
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
              placeholder="Search tools..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs border border-slate-700/60 bg-white dark:bg-[#0c1528] outline-none focus:border-cyan-400"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setPage(1);
              setCategoryFilter(e.target.value);
            }}
            className="px-3 py-2 rounded-xl text-xs border border-slate-700/60 bg-white dark:bg-[#0c1528]"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.slug}>
                {cat.name?.en || cat.slug}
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
            <option value="">All Active/Draft</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-700/60 hover:bg-blue-500/10"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_16px_rgba(37,99,235,0.4)]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Tool</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1528] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading tools...</div>
        ) : error ? (
          <div className="p-8 text-center text-xs text-orange-400">{error}</div>
        ) : tools.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No tools matched the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/60 text-slate-400">
                  <th className="py-3 px-4 font-semibold">Tool</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Runs</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {tools.map((tool) => (
                  <tr key={tool._id} className="hover:bg-blue-500/5">
                    <td className="py-3 px-4">
                      <p className="font-semibold">{tool.name?.en || tool.slug}</p>
                      <p className="text-[11px] text-slate-400">{tool.path}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-cyan-300">
                        {tool.categorySlug}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full font-medium ${
                          tool.status === "active" && tool.isPublished
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-slate-700/40 text-slate-300"
                        }`}
                      >
                        {tool.status} {tool.isPublished ? "• published" : "• draft"}
                      </span>
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      {Number(tool.usageCount || 0).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          title="Toggle Featured"
                          onClick={() =>
                            handleQuickToggle(tool, { isFeatured: !tool.isFeatured })
                          }
                          className={`p-1.5 rounded-lg border border-slate-700/50 ${
                            tool.isFeatured ? "text-amber-400 bg-amber-500/10" : "text-slate-400"
                          }`}
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Toggle Publish"
                          onClick={() =>
                            handleQuickToggle(tool, { isPublished: !tool.isPublished })
                          }
                          className="p-1.5 rounded-lg border border-slate-700/50 text-cyan-400 hover:bg-cyan-500/10"
                        >
                          {tool.isPublished ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="Edit Tool"
                          onClick={() => openEditModal(tool)}
                          className="p-1.5 rounded-lg border border-slate-700/50 text-blue-400 hover:bg-blue-500/10"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete Tool"
                          onClick={() => handleSafeDelete(tool)}
                          className="p-1.5 rounded-lg border border-slate-700/50 text-orange-400 hover:bg-orange-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800/50 text-xs text-slate-400">
          <span>Total: {meta.total || 0}</span>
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0c1528] text-slate-100 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold">
                {editingTool ? "Edit Tool" : "Add New Tool"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Name (EN) *</label>
                <input
                  required
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Name (HI)</label>
                <input
                  value={form.nameHi}
                  onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Category *</label>
                <select
                  required
                  value={form.categorySlug}
                  onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c.slug}>
                      {c.name?.en || c.slug}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-400 mb-1">Short Description (EN)</label>
              <textarea
                rows={2}
                value={form.shortDescriptionEn}
                onChange={(e) =>
                  setForm({ ...form, shortDescriptionEn: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                <span>Published</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <span>Featured</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isPopular}
                  onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
                />
                <span>Popular</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs border border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Tool"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}