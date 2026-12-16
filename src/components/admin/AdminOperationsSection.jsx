import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Trash2,
  Download,
  CheckCheck,
  Save,
  KeyRound,
} from "lucide-react";
import { adminRequest, downloadCsv } from "../../services/adminApi";

export default function AdminOperationsSection({
  section,
  adminUser,
  onNotificationsUpdated,
}) {
  const [items, setItems] = useState([]);
  const [metaObj, setMetaObj] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Quick form states for key sections
  const [categoryForm, setCategoryForm] = useState({ nameEn: "", nameHi: "", slug: "" });
  const [langForm, setLangForm] = useState({
    code: "",
    name: "",
    nativeName: "",
    locale: "",
    direction: "ltr",
  });
  const [seoForm, setSeoForm] = useState({
    routePath: "/",
    metaTitle: "",
    metaDescription: "",
    robots: "index, follow",
  });
  const [mediaForm, setMediaForm] = useState({
    title: "",
    url: "",
    assetType: "tool_icon",
    altText: "",
  });
  const [settingsForm, setSettingsForm] = useState({
    siteName: "Global Tech Tools",
    tagline: "Explore • Learn • Create • Grow",
    contactEmail: "",
    defaultLang: "en",
    defaultTheme: "system",
    maintenanceMode: false,
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const loadSection = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (section === "categories") {
        const res = await adminRequest("/api/categories/admin/all");
        setItems(res.data || []);
      } else if (section === "languages") {
        const res = await adminRequest("/api/languages/admin/all");
        setItems(res.data || []);
      } else if (section === "messages") {
        const res = await adminRequest("/api/contact/admin?limit=50");
        setItems(res.data || []);
      } else if (section === "newsletter") {
        const res = await adminRequest("/api/newsletter/admin/list?limit=50");
        setItems(res.data || []);
      } else if (section === "seo") {
        const res = await adminRequest("/api/seo/admin/records?limit=50");
        setItems(res.data || []);
      } else if (section === "media") {
        const res = await adminRequest("/api/media?limit=50");
        setItems(res.data || []);
      } else if (section === "notifications") {
        const res = await adminRequest("/api/notifications/admin?limit=50");
        setItems(res.data?.items || []);
        setMetaObj({ unreadCount: res.data?.unreadCount || 0 });
      } else if (section === "logs") {
        const res = await adminRequest("/api/admin/activity-logs?limit=50");
        setItems(res.data || []);
      } else if (section === "settings") {
        const res = await adminRequest("/api/settings/admin");
        const s = res.data?.settings;
        if (s) {
          setSettingsForm({
            siteName: s.siteName || "Global Tech Tools",
            tagline: s.tagline || "",
            contactEmail: s.contactEmail || "",
            defaultLang: s.defaultLang || "en",
            defaultTheme: s.defaultTheme || "system",
            maintenanceMode: Boolean(s.maintenanceMode),
          });
        }
        setMetaObj(res.data?.integrations || {});
      } else if (section === "profile") {
        setItems([]);
      }
    } catch (err) {
      setError(err.message || `Failed to load ${section}.`);
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    loadSection();
  }, [loadSection]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest("/api/categories", {
        method: "POST",
        body: {
          name: { en: categoryForm.nameEn, hi: categoryForm.nameHi },
          slug: categoryForm.slug,
        },
      });
      setCategoryForm({ nameEn: "", nameHi: "", slug: "" });
      await loadSection();
    } catch (err) {
      alert(err.message || "Could not create category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name?.en || cat.slug}"?`)) return;
    try {
      await adminRequest(`/api/categories/${cat._id}`, { method: "DELETE" });
      await loadSection();
    } catch (err) {
      alert(err.message || "Cannot delete category in use.");
    }
  };

  const handleAddLanguage = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest("/api/languages/admin", {
        method: "POST",
        body: langForm,
      });
      setLangForm({
        code: "",
        name: "",
        nativeName: "",
        locale: "",
        direction: "ltr",
      });
      await loadSection();
    } catch (err) {
      alert(err.message || "Could not save language.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleLanguage = async (lang) => {
    try {
      await adminRequest(`/api/languages/admin/${lang.code}`, {
        method: "PATCH",
        body: { isEnabled: !lang.isEnabled },
      });
      await loadSection();
    } catch (err) {
      alert(err.message || "Failed to toggle language.");
    }
  };

  const handleMessageStatus = async (id, status) => {
    try {
      await adminRequest(`/api/contact/admin/${id}`, {
        method: "PATCH",
        body: { status },
      });
      await loadSection();
    } catch (err) {
      alert(err.message || "Failed to update message status.");
    }
  };

  const handleExportSubscribers = async () => {
    try {
      const csv = await adminRequest("/api/newsletter/admin/export");
      downloadCsv(csv, "gtt-newsletter-subscribers.csv");
    } catch (err) {
      alert(err.message || "Export failed.");
    }
  };

  const handleSaveSeo = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest("/api/seo/admin/records", {
        method: "PUT",
        body: seoForm,
      });
      setSeoForm({
        routePath: "/",
        metaTitle: "",
        metaDescription: "",
        robots: "index, follow",
      });
      await loadSection();
    } catch (err) {
      alert(err.message || "Could not save SEO record.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddMedia = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest("/api/media", {
        method: "POST",
        body: mediaForm,
      });
      setMediaForm({
        title: "",
        url: "",
        assetType: "tool_icon",
        altText: "",
      });
      await loadSection();
    } catch (err) {
      alert(err.message || "Could not save media asset.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMedia = async (asset) => {
    if (!window.confirm(`Delete media asset "${asset.title}"?`)) return;
    try {
      await adminRequest(`/api/media/${asset._id}`, { method: "DELETE" });
      await loadSection();
    } catch (err) {
      alert(err.message || "Delete failed.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await adminRequest("/api/notifications/admin/read-all", { method: "POST" });
      await loadSection();
      if (onNotificationsUpdated) onNotificationsUpdated();
    } catch (err) {
      alert(err.message || "Failed to update notifications.");
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest("/api/settings/admin", {
        method: "PUT",
        body: settingsForm,
      });
      alert("Site settings saved.");
      await loadSection();
    } catch (err) {
      alert(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest("/api/auth/change-password", {
        method: "POST",
        body: passwordForm,
      });
      setPasswordForm({ currentPassword: "", newPassword: "" });
      alert("Password changed successfully.");
    } catch (err) {
      alert(err.message || "Could not change password.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0c1528] p-8 text-center text-xs text-slate-400">
        Loading {section}...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-orange-500/40 bg-orange-500/10 p-6 text-xs text-orange-300">
        {error}
      </div>
    );
  }

  // CATEGORIES
  if (section === "categories") {
    return (
      <div className="space-y-5">
        <form
          onSubmit={handleAddCategory}
          className="rounded-2xl border border-slate-800 bg-[#0c1528] p-4 flex flex-wrap gap-3 text-xs"
        >
          <input
            required
            placeholder="Category Name (EN) *"
            value={categoryForm.nameEn}
            onChange={(e) => setCategoryForm({ ...categoryForm, nameEn: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700 flex-1 min-w-[160px]"
          />
          <input
            placeholder="Category Name (HI)"
            value={categoryForm.nameHi}
            onChange={(e) => setCategoryForm({ ...categoryForm, nameHi: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700 flex-1 min-w-[160px]"
          />
          <input
            placeholder="Slug (optional)"
            value={categoryForm.slug}
            onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700 w-40"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </form>

        <div className="rounded-2xl border border-slate-800 bg-[#0c1528] divide-y divide-slate-800/60 text-xs">
          {items.length === 0 ? (
            <p className="p-6 text-center text-slate-400">No categories found.</p>
          ) : (
            items.map((cat) => (
              <div
                key={cat._id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold">{cat.name?.en || cat.slug}</p>
                  <p className="text-[11px] text-slate-400">
                    slug: {cat.slug} • tools: {cat.toolCount || 0}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="p-1.5 rounded-lg border border-slate-700 text-orange-400 hover:bg-orange-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // LANGUAGES (LTR / RTL + ANY LANGUAGE)
  if (section === "languages") {
    return (
      <div className="space-y-5">
        <form
          onSubmit={handleAddLanguage}
          className="rounded-2xl border border-slate-800 bg-[#0c1528] p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs"
        >
          <input
            required
            placeholder="Code (e.g. ar, fr, es) *"
            value={langForm.code}
            onChange={(e) => setLangForm({ ...langForm, code: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <input
            required
            placeholder="Name (e.g. Arabic) *"
            value={langForm.name}
            onChange={(e) => setLangForm({ ...langForm, name: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <input
            placeholder="Native Name (e.g. العربية)"
            value={langForm.nativeName}
            onChange={(e) => setLangForm({ ...langForm, nativeName: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <select
            value={langForm.direction}
            onChange={(e) => setLangForm({ ...langForm, direction: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          >
            <option value="ltr">LTR (Left-to-Right)</option>
            <option value="rtl">RTL (Right-to-Left)</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white"
          >
            <Plus className="w-4 h-4" />
            <span>Add Language</span>
          </button>
        </form>

        <div className="rounded-2xl border border-slate-800 bg-[#0c1528] divide-y divide-slate-800/60 text-xs">
          {items.length === 0 ? (
            <p className="p-6 text-center text-slate-400">No languages configured yet.</p>
          ) : (
            items.map((lang) => (
              <div
                key={lang._id || lang.code}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold">
                    {lang.name}{" "}
                    <span className="text-cyan-400">({lang.nativeName || lang.code})</span>
                  </p>
                  <p className="text-[11px] text-slate-400 uppercase">
                    {lang.code} • {lang.direction} • {lang.completenessPercent ?? 0}% complete
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleLanguage(lang)}
                  className={`px-3 py-1.5 rounded-xl font-semibold ${
                    lang.isEnabled
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {lang.isEnabled ? "Enabled" : "Disabled"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // MESSAGES & SUPPORT
  if (section === "messages") {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0c1528] divide-y divide-slate-800/60 text-xs">
        {items.length === 0 ? (
          <p className="p-6 text-center text-slate-400">No messages found.</p>
        ) : (
          items.map((msg) => (
            <div
              key={msg._id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="font-semibold">
                  {msg.name} <span className="text-slate-400">({msg.email})</span>
                </p>
                {msg.subject && <p className="text-cyan-400 font-medium">{msg.subject}</p>}
                <p className="text-slate-300">{msg.message}</p>
              </div>
              <select
                value={msg.status}
                onChange={(e) => handleMessageStatus(msg._id, e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#070d1b] border border-slate-700 self-start"
              >
                <option value="new">new</option>
                <option value="in_progress">in_progress</option>
                <option value="resolved">resolved</option>
                <option value="archived">archived</option>
              </select>
            </div>
          ))
        )}
      </div>
    );
  }

  // NEWSLETTER
  if (section === "newsletter") {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleExportSubscribers}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-700 hover:bg-blue-500/10"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0c1528] divide-y divide-slate-800/60 text-xs">
          {items.length === 0 ? (
            <p className="p-6 text-center text-slate-400">No subscribers found.</p>
          ) : (
            items.map((sub) => (
              <div key={sub._id} className="px-4 py-3 flex items-center justify-between">
                <span>{sub.email}</span>
                <span className="text-cyan-400 uppercase">{sub.status}</span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // SEO
  if (section === "seo") {
    return (
      <div className="space-y-5">
        <form
          onSubmit={handleSaveSeo}
          className="rounded-2xl border border-slate-800 bg-[#0c1528] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
        >
          <input
            required
            placeholder="Route Path (e.g. /tools) *"
            value={seoForm.routePath}
            onChange={(e) => setSeoForm({ ...seoForm, routePath: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <input
            placeholder="Meta Title"
            value={seoForm.metaTitle}
            onChange={(e) => setSeoForm({ ...seoForm, metaTitle: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <input
            placeholder="Meta Description"
            value={seoForm.metaDescription}
            onChange={(e) => setSeoForm({ ...seoForm, metaDescription: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white"
          >
            Save SEO
          </button>
        </form>

        <div className="rounded-2xl border border-slate-800 bg-[#0c1528] divide-y divide-slate-800/60 text-xs">
          {items.length === 0 ? (
            <p className="p-6 text-center text-slate-400">No custom SEO records saved yet.</p>
          ) : (
            items.map((rec) => (
              <div key={rec._id} className="p-4">
                <p className="font-semibold text-cyan-400">{rec.routePath}</p>
                <p className="font-medium mt-0.5">{rec.metaTitle}</p>
                <p className="text-slate-400 text-[11px]">{rec.metaDescription}</p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // MEDIA LIBRARY
  if (section === "media") {
    return (
      <div className="space-y-5">
        <form
          onSubmit={handleAddMedia}
          className="rounded-2xl border border-slate-800 bg-[#0c1528] p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs"
        >
          <input
            required
            placeholder="Asset Title *"
            value={mediaForm.title}
            onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <input
            required
            placeholder="Asset URL (https://... or /...) *"
            value={mediaForm.url}
            onChange={(e) => setMediaForm({ ...mediaForm, url: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <select
            value={mediaForm.assetType}
            onChange={(e) => setMediaForm({ ...mediaForm, assetType: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          >
            <option value="logo">logo</option>
            <option value="favicon">favicon</option>
            <option value="tool_icon">tool_icon</option>
            <option value="category_icon">category_icon</option>
            <option value="tool_illustration">tool_illustration</option>
            <option value="blog_image">blog_image</option>
            <option value="affiliate_image">affiliate_image</option>
            <option value="banner">banner</option>
            <option value="dashboard_graphic">dashboard_graphic</option>
          </select>
          <input
            placeholder="Alt Text"
            value={mediaForm.altText}
            onChange={(e) => setMediaForm({ ...mediaForm, altText: e.target.value })}
            className="px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white"
          >
            Add Asset
          </button>
        </form>

        <div className="rounded-2xl border border-slate-800 bg-[#0c1528] divide-y divide-slate-800/60 text-xs">
          {items.length === 0 ? (
            <p className="p-6 text-center text-slate-400">No media assets registered yet.</p>
          ) : (
            items.map((asset) => (
              <div
                key={asset._id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold">{asset.title}</p>
                  <p className="text-[11px] text-slate-400">
                    {asset.assetType} • {asset.url}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMedia(asset)}
                  className="p-1.5 rounded-lg border border-slate-700 text-orange-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // NOTIFICATIONS
  if (section === "notifications") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Unread alerts: {metaObj?.unreadCount || 0}
          </span>
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-600/20 text-cyan-300 border border-cyan-500/30"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0c1528] divide-y divide-slate-800/60 text-xs">
          {items.length === 0 ? (
            <p className="p-6 text-center text-slate-400">No admin notifications.</p>
          ) : (
            items.map((n) => (
              <div key={n._id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{n.title}</p>
                  {n.body && <p className="text-slate-400 mt-0.5">{n.body}</p>}
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] ${
                    n.isRead
                      ? "bg-slate-800 text-slate-400"
                      : "bg-orange-500/20 text-orange-300"
                  }`}
                >
                  {n.isRead ? "Read" : "Unread"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ACTIVITY LOGS & ROLES VIEW
  if (section === "logs" || section === "roles") {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0c1528] overflow-x-auto text-xs">
        {section === "roles" && (
          <div className="p-4 border-b border-slate-800 text-slate-300">
            Supported platform roles: <strong className="text-cyan-400">super_admin</strong>,{" "}
            <strong className="text-blue-400">admin</strong>,{" "}
            <strong className="text-purple-400">editor</strong>,{" "}
            <strong className="text-emerald-400">support</strong>, and{" "}
            <strong className="text-slate-200">user</strong>. Role assignments are audited
            in Activity Logs below.
          </div>
        )}
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Target</th>
              <th className="py-3 px-4">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {items.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-6 text-center text-slate-400">
                  No activity logs recorded yet.
                </td>
              </tr>
            ) : (
              items.map((log) => (
                <tr key={log._id}>
                  <td className="py-3 px-4 font-semibold text-cyan-400">{log.action}</td>
                  <td className="py-3 px-4">
                    {log.targetType} {log.targetId ? `(${log.targetId})` : ""}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  // SITE SETTINGS
  if (section === "settings") {
    return (
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl border border-slate-800 bg-[#0c1528] p-5 space-y-4 text-xs max-w-2xl"
      >
        <h3 className="text-sm font-bold">Global Platform Settings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-400 mb-1">Site Name</label>
            <input
              value={settingsForm.siteName}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, siteName: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Contact Email</label>
            <input
              value={settingsForm.contactEmail}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={settingsForm.maintenanceMode}
            onChange={(e) =>
              setSettingsForm({ ...settingsForm, maintenanceMode: e.target.checked })
            }
          />
          <span>Maintenance Mode</span>
        </label>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </form>
    );
  }

  // ADMIN PROFILE
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
      <div className="rounded-2xl border border-slate-800 bg-[#0c1528] p-5 space-y-2">
        <h3 className="text-sm font-bold mb-2">Admin Account</h3>
        <p>
          <span className="text-slate-400">Name:</span> {adminUser?.name || "-"}
        </p>
        <p>
          <span className="text-slate-400">Email:</span> {adminUser?.email || "-"}
        </p>
        <p>
          <span className="text-slate-400">Role:</span>{" "}
          <span className="text-cyan-400 uppercase font-semibold">
            {adminUser?.role || "admin"}
          </span>
        </p>
      </div>

      <form
        onSubmit={handleChangePassword}
        className="rounded-2xl border border-slate-800 bg-[#0c1528] p-5 space-y-3"
      >
        <h3 className="text-sm font-bold flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-cyan-400" />
          <span>Change Password</span>
        </h3>
        <input
          type="password"
          required
          placeholder="Current Password"
          value={passwordForm.currentPassword}
          onChange={(e) =>
            setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
          }
          className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="New Password (min 8 chars)"
          value={passwordForm.newPassword}
          onChange={(e) =>
            setPasswordForm({ ...passwordForm, newPassword: e.target.value })
          }
          className="w-full px-3 py-2 rounded-xl bg-[#070d1b] border border-slate-700"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-xl font-semibold bg-blue-600 hover:bg-blue-500 text-white"
        >
          {saving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}