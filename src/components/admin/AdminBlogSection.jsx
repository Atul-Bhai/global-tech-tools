import React, { useState, useEffect, useCallback } from "react";
import { Plus, Search, Edit3, Trash2, Download, X } from "lucide-react";
import { adminRequest, downloadCsv } from "../../services/adminApi";

export default function AdminBlogSection() {
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [langFilter, setLangFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    lang: "en",
    translationGroupId: "",
    categorySlug: "general",
    excerpt: "",
    content: "",
    coverImage: "",
    status: "draft",
  });

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (langFilter.trim()) params.set("lang", langFilter.trim().toLowerCase());

      const res = await adminRequest(`/api/blog/admin/all?${params.toString()}`);
      setPosts(res.data || []);
      setMeta(res.meta || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      setError(err.message || "Failed to load blog posts.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, langFilter]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      title: "",
      slug: "",
      lang: "en",
      translationGroupId: "",
      categorySlug: "general",
      excerpt: "",
      content: "",
      coverImage: "",
      status: "draft",
    });
    setModalOpen(true);
  };

  const openEdit = async (id) => {
    try {
      const res = await adminRequest(`/api/blog/admin/${id}`);
      const p = res.data;
      setEditingId(p._id);
      setForm({
        title: p.title || "",
        slug: p.slug || "",
        lang: p.lang || "en",
        translationGroupId: p.translationGroupId || "",
        categorySlug: p.categorySlug || "general",
        excerpt: p.excerpt || "",
        content: p.content || "",
        coverImage: p.coverImage || "",
        status: p.status || "draft",
      });
      setModalOpen(true);
    } catch (err) {
      alert(err.message || "Failed to load post content.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await adminRequest(`/api/blog/${editingId}`, {
          method: "PUT",
          body: form,
        });
      } else {
        await adminRequest("/api/blog", {
          method: "POST",
          body: form,
        });
      }
      setModalOpen(false);
      await loadPosts();
    } catch (err) {
      alert(err.message || "Could not save blog post.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete post "${post.title}"?`)) return;
    try {
      await adminRequest(`/api/blog/${post._id}`, { method: "DELETE" });
      await loadPosts();
    } catch (err) {
      alert(err.message || "Delete failed.");
    }
  };

  const handleExport = async () => {
    try {
      const csv = await adminRequest("/api/blog/admin/all?export=csv");
      downloadCsv(csv, "gtt-blog-posts.csv");
    } catch (err) {
      alert(err.message || "Export failed.");
    }
  };

  return (
    <div className="space-y-5">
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
              placeholder="Search articles..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs border border-slate-700/60 bg-white dark:bg-[#0c1528] outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="px-3 py-2 rounded-xl text-xs border border-slate-700/60 bg-white dark:bg-[#0c1528]"
          >
            <option value="">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <input
            type="text"
            value={langFilter}
            onChange={(e) => {
              setPage(1);
              setLangFilter(e.target.value);
            }}
            placeholder="Lang (en, hi, ar...)"
            className="w-32 px-3 py-2 rounded-xl text-xs border border-slate-700/60 bg-white dark:bg-[#0c1528]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-700/60 hover:bg-blue-500/10"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
          >
            <Plus className="w-4 h-4" />
            <span>New Post</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1528] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading posts...</div>
        ) : error ? (
          <div className="p-8 text-center text-xs text-orange-400">{error}</div>
        ) : posts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">No blog posts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/60 text-slate-400">
                  <th className="py-3 px-4 font-semibold">Title</th>
                  <th className="py-3 px-4 font-semibold">Lang</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Views</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {posts.map((post) => (
                  <tr key={post._id} className="hover:bg-blue-500/5">
                    <td className="py-3 px-4">
                      <p className="font-semibold">{post.title}</p>
                      <p className="text-[11px] text-slate-400">/blog/{post.slug}</p>
                    </td>
                    <td className="py-3 px-4 uppercase text-cyan-400 font-semibold">
                      {post.lang}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full font-medium ${
                          post.status === "published"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {post.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      {Number(post.viewsCount || 0).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(post._id)}
                          className="p-1.5 rounded-lg border border-slate-700/50 text-blue-400 hover:bg-blue-500/10"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(post)}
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
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0c1528] text-slate-100 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold">
                {editingId ? "Edit Blog Post" : "Create Blog Post"}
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
              <div className="sm:col-span-2">
                <label className="block text-slate-400 mb-1">Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Language Code *</label>
                <input
                  required
                  value={form.lang}
                  onChange={(e) => setForm({ ...form, lang: e.target.value })}
                  placeholder="en, hi, ar, es..."
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-slate-400 mb-1">Excerpt</label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
              />
            </div>

            <div className="text-xs">
              <label className="block text-slate-400 mb-1">Article Content *</label>
              <textarea
                required
                rows={8}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700 font-mono"
              />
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
                {saving ? "Saving..." : "Save Post"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}