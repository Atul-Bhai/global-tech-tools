import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, TOOLS } from "../data/toolsData";
import BrandLogo from "../components/BrandLogo";
import StatusState from "../components/StatusState";
import AdminChartsPanel from "../components/AdminChartsPanel";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const AFFILIATES_STORAGE_KEY = "gtt_admin_affiliates_v1";
const CUSTOM_CATS_STORAGE_KEY = "gtt_admin_custom_categories_v1";
const DISABLED_TOOLS_STORAGE_KEY = "gtt_admin_disabled_tools_v1";
const ADMIN_NOTE_STORAGE_KEY = "gtt_admin_note_v1";

const DEFAULT_AFFILIATES = [
  {
    id: "aff-hostinger",
    name: "Hostinger Web Hosting",
    category: "Hosting & Cloud",
    url: "https://www.hostinger.in",
    tag: "Featured Partner",
    clicks: 0,
  },
  {
    id: "aff-canva",
    name: "Canva Pro Tools",
    category: "Design & Creative",
    url: "https://www.canva.com",
    tag: "Creator Pick",
    clicks: 0,
  },
];

const PLANNED_CATEGORIES = [
  "AI & SaaS",
  "Hosting & Cloud",
  "Design & Creative",
  "SEO & Marketing",
  "Developer Tools",
  "Productivity & Office",
  "Finance & Business",
  "Education & Study",
  "Social Media & Video",
  "E-Commerce & Shopping",
];

function readJsonArray(key, fallback = []) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function AdminLoginPage({
  lang = "en",
  user,
  recentToolIds = [],
  affiliateClicksLog = [],
  onAuthSuccess,
  onLogout,
  onBackHome,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [localAdminUser, setLocalAdminUser] = useState(null);

  const activeUser = user?.role === "admin" ? user : localAdminUser;

  const [activeSideTab, setActiveSideTab] = useState("overview");
  const [dataLoading, setDataLoading] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [overview, setOverview] = useState(null);
  const [analyticsSeries, setAnalyticsSeries] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [messagesList, setMessagesList] = useState([]);
  const [subscribersList, setSubscribersList] = useState([]);

  const [affiliates, setAffiliates] = useState(() => {
    const saved = readJsonArray(AFFILIATES_STORAGE_KEY, null);
    return saved && saved.length > 0 ? saved : DEFAULT_AFFILIATES;
  });
  const [editingAffId, setEditingAffId] = useState(null);
  const [affName, setAffName] = useState("");
  const [affCategory, setAffCategory] = useState("AI & SaaS");
  const [affUrl, setAffUrl] = useState("");
  const [affTag, setAffTag] = useState("Recommended");
  const [affNotice, setAffNotice] = useState("");
  const [affSearch, setAffSearch] = useState("");
  const [affCatFilter, setAffCatFilter] = useState("all");

  const [customCategories, setCustomCategories] = useState(() =>
    readJsonArray(CUSTOM_CATS_STORAGE_KEY, [])
  );
  const [newCatName, setNewCatName] = useState("");
  const [catSearch, setCatSearch] = useState("");
  const [catNotice, setCatNotice] = useState("");

  const [disabledToolIds, setDisabledToolIds] = useState(() =>
    readJsonArray(DISABLED_TOOLS_STORAGE_KEY, [])
  );
  const [toolSearch, setToolSearch] = useState("");
  const [toolCatFilter, setToolCatFilter] = useState("all");
  const [toolNotice, setToolNotice] = useState("");

  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userNotice, setUserNotice] = useState("");

  const [msgSearch, setMsgSearch] = useState("");
  const [msgStatusFilter, setMsgStatusFilter] = useState("all");
  const [readMsgIds, setReadMsgIds] = useState([]);
  const [msgNotice, setMsgNotice] = useState("");

  const [subSearch, setSubSearch] = useState("");
  const [subNotice, setSubNotice] = useState("");

  const [adminNote, setAdminNote] = useState(() => {
    try {
      return window.localStorage.getItem(ADMIN_NOTE_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  });
  const [settingsNotice, setSettingsNotice] = useState("");
  const importInputRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(AFFILIATES_STORAGE_KEY, JSON.stringify(affiliates));
    } catch {}
  }, [affiliates]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_CATS_STORAGE_KEY, JSON.stringify(customCategories));
    } catch {}
  }, [customCategories]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DISABLED_TOOLS_STORAGE_KEY, JSON.stringify(disabledToolIds));
    } catch {}
  }, [disabledToolIds]);

  const categoryOptions = useMemo(() => {
    const fromTools = Array.isArray(CATEGORIES)
      ? CATEGORIES.map((c) => c?.name?.en || c?.id).filter(Boolean)
      : [];
    return Array.from(new Set([...fromTools, ...PLANNED_CATEGORIES, ...customCategories]));
  }, [customCategories]);

  async function fetchAdminData() {
    const token = window.localStorage.getItem("gtt_token");
    if (!token) return;

    setDataLoading(true);
    setSyncMsg("");
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const res = await fetch(`${API_BASE}/admin/overview`, { headers });
      if (res.ok) {
        const json = await res.json();
        setOverview(json.overview || json.data?.overview || json.data || json);
        if (json.analytics || json.data?.analytics) {
          setAnalyticsSeries(json.analytics || json.data.analytics);
        }
        setSyncMsg("Synced with /admin/overview");
      } else {
        setSyncMsg(`Overview status: ${res.status}`);
      }
    } catch {
      setSyncMsg("Backend connection issue");
    }

    try {
      const uRes = await fetch(`${API_BASE}/admin/users`, { headers });
      if (uRes.ok) {
        const uJson = await uRes.json();
        const arr = uJson.users || uJson.data;
        if (Array.isArray(arr)) setUsersList(arr);
      }
    } catch {}

    try {
      const mRes = await fetch(`${API_BASE}/admin/messages`, { headers });
      if (mRes.ok) {
        const mJson = await mRes.json();
        const arr = mJson.messages || mJson.data;
        if (Array.isArray(arr)) setMessagesList(arr);
      }
    } catch {}

    try {
      const sRes = await fetch(`${API_BASE}/admin/subscribers`, { headers });
      if (sRes.ok) {
        const sJson = await sRes.json();
        const arr = sJson.subscribers || sJson.data;
        if (Array.isArray(arr)) setSubscribersList(arr);
      }
    } catch {}

    setDataLoading(false);
  }

  useEffect(() => {
    if (activeUser?.role === "admin") {
      fetchAdminData();
    }
  }, [activeUser]);

  async function handleAdminLogin(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setAuthLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Admin login failed.");
        setAuthLoading(false);
        return;
      }

      if (data.user?.role !== "admin") {
        setError("इस अकाउंट का रोल 'admin' नहीं है।");
        setAuthLoading(false);
        return;
      }

      if (data.token) window.localStorage.setItem("gtt_token", data.token);
      window.localStorage.setItem("gtt_user", JSON.stringify(data.user));

      setLocalAdminUser(data.user);
      setSuccessMsg("Admin login successful!");
      setAuthLoading(false);
      if (onAuthSuccess) onAuthSuccess(data.user, data.token);
    } catch {
      setError(`बैकएंड सर्वर कनेक्ट नहीं हो पा रहा (${API_BASE})।`);
      setAuthLoading(false);
    }
  }

  function handleAdminLogoutClick() {
    setLocalAdminUser(null);
    if (onLogout) onLogout();
  }

  function resetAffiliateForm() {
    setEditingAffId(null);
    setAffName("");
    setAffCategory(categoryOptions[0] || "AI & SaaS");
    setAffUrl("");
    setAffTag("Recommended");
  }

  async function handleSaveAffiliate(e) {
    e.preventDefault();
    setAffNotice("");

    const cleanName = affName.trim();
    const cleanUrl = affUrl.trim();
    if (!cleanName || !cleanUrl) {
      setAffNotice("Partner Name और URL दोनों ज़रूरी हैं।");
      return;
    }

    const formattedUrl = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;
    const token = window.localStorage.getItem("gtt_token");

    if (editingAffId) {
      const updatedItem = {
        id: editingAffId,
        name: cleanName,
        category: affCategory,
        url: formattedUrl,
        tag: affTag.trim() || "Partner",
      };
      setAffiliates((prev) =>
        prev.map((item) => (item.id === editingAffId ? { ...item, ...updatedItem } : item))
      );
      setAffNotice("Affiliate link अपडेट हो गया है।");
      resetAffiliateForm();

      if (token) {
        try {
          await fetch(`${API_BASE}/admin/affiliates/${editingAffId}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(updatedItem),
          });
        } catch {}
      }
      return;
    }

    const newItem = {
      id: `aff-${Date.now()}`,
      name: cleanName,
      category: affCategory,
      url: formattedUrl,
      tag: affTag.trim() || "Partner",
      clicks: 0,
    };

    setAffiliates((prev) => [newItem, ...prev]);
    setAffNotice("नया affiliate link जुड़ गया है।");
    resetAffiliateForm();

    if (token) {
      try {
        await fetch(`${API_BASE}/admin/affiliates`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newItem),
        });
      } catch {}
    }
  }

  function handleStartEditAffiliate(item) {
    setEditingAffId(item.id);
    setAffName(item.name);
    setAffCategory(item.category);
    setAffUrl(item.url);
    setAffTag(item.tag || "Partner");
    setAffNotice(`Editing: ${item.name}`);
  }

  function handleIncrementAffiliateClick(id) {
    setAffiliates((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, clicks: Number(item.clicks || 0) + 1 } : item
      )
    );
    setAffNotice("Click count (+1) अपडेट हो गया।");
  }

  async function handleDeleteAffiliate(id) {
    setAffiliates((prev) => prev.filter((item) => item.id !== id));
    if (editingAffId === id) resetAffiliateForm();
    setAffNotice("Affiliate link हटा दिया गया है।");

    const token = window.localStorage.getItem("gtt_token");
    if (token) {
      try {
        await fetch(`${API_BASE}/admin/affiliates/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
  }

  function handleAddCategory(e) {
    e.preventDefault();
    setCatNotice("");
    const clean = newCatName.trim();
    if (!clean) return;
    if (categoryOptions.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setCatNotice("यह श्रेणी पहले से मौजूद है।");
      return;
    }
    setCustomCategories((prev) => [...prev, clean]);
    setNewCatName("");
    setCatNotice(`श्रेणी "${clean}" जुड़ गई।`);
  }

  function handleRemoveCustomCategory(catName) {
    setCustomCategories((prev) => prev.filter((c) => c !== catName));
    setCatNotice(`कस्टम श्रेणी "${catName}" हटा दी गई।`);
  }

  function handleToggleToolActive(toolId) {
    setDisabledToolIds((prev) => {
      const exists = prev.includes(toolId);
      const next = exists ? prev.filter((id) => id !== toolId) : [...prev, toolId];
      setToolNotice(exists ? `Tool "${toolId}" enabled.` : `Tool "${toolId}" disabled.`);
      return next;
    });
  }

  async function handleChangeUserRole(targetUser, nextRole) {
    const uid = targetUser._id || targetUser.id;
    setUsersList((prev) =>
      prev.map((u) => ((u._id || u.id) === uid ? { ...u, role: nextRole } : u))
    );
    setUserNotice(`${targetUser.email} का रोल "${nextRole}" सेट किया गया।`);

    const token = window.localStorage.getItem("gtt_token");
    if (token && uid) {
      try {
        await fetch(`${API_BASE}/admin/users/${uid}/role`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role: nextRole }),
        });
      } catch {}
    }
  }

  function handleToggleMessageRead(msgKey) {
    setReadMsgIds((prev) =>
      prev.includes(msgKey) ? prev.filter((k) => k !== msgKey) : [...prev, msgKey]
    );
    setMsgNotice("मैसेज स्टेटस अपडेट हो गया।");
  }

  async function handleDeleteMessage(msgKey) {
    setMessagesList((prev) =>
      prev.filter((m, i) => (m._id || m.id || `${m.email}-${i}`) !== msgKey)
    );
    setMsgNotice("मैसेज हटा दिया गया।");

    const token = window.localStorage.getItem("gtt_token");
    if (token && msgKey && !String(msgKey).includes("@")) {
      try {
        await fetch(`${API_BASE}/admin/messages/${msgKey}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
  }

  function handleCopyText(textToCopy, label = "Copied") {
    if (!textToCopy) return;
    navigator.clipboard?.writeText(textToCopy).catch(() => {});
    setSyncMsg(`${label} copied`);
  }

  function handleSaveSettings(e) {
    e.preventDefault();
    try {
      window.localStorage.setItem(ADMIN_NOTE_STORAGE_KEY, adminNote);
      setSettingsNotice("सेटिंग्स और एडमिन नोट्स सेव हो गए।");
    } catch {
      setSettingsNotice("सेव नहीं हो पाया।");
    }
  }

  function handleExportBackup() {
    const backupPayload = {
      exportedAt: new Date().toISOString(),
      affiliates,
      customCategories,
      disabledToolIds,
      adminNote,
    };
    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `global-tech-tools-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSettingsNotice("Admin backup JSON डाउनलोड हो गया।");
  }

  function handleImportBackup(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (Array.isArray(parsed.affiliates)) setAffiliates(parsed.affiliates);
        if (Array.isArray(parsed.customCategories)) setCustomCategories(parsed.customCategories);
        if (Array.isArray(parsed.disabledToolIds)) setDisabledToolIds(parsed.disabledToolIds);
        if (typeof parsed.adminNote === "string") {
          setAdminNote(parsed.adminNote);
          window.localStorage.setItem(ADMIN_NOTE_STORAGE_KEY, parsed.adminNote);
        }
        setSettingsNotice("बैकअप सफलतापूर्वक रिस्टोर हो गया।");
      } catch {
        setSettingsNotice("अमान्य बैकअप JSON फ़ाइल।");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleExportSubscribersCsv() {
    const emails = subscribersList
      .map((s) => (typeof s === "string" ? s : s.email))
      .filter(Boolean);
    if (emails.length === 0) {
      setSubNotice("एक्सपोर्ट करने के लिए कोई सब्सक्राइबर ईमेल उपलब्ध नहीं है।");
      return;
    }
    const csv = ["email", ...emails].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setSubNotice(`${emails.length} subscribers CSV एक्सपोर्ट हो गए।`);
  }

  const allTools = Array.isArray(TOOLS) ? TOOLS : [];

  const totalAffiliateClicks = useMemo(() => {
    const fromOverview = Number(overview?.affiliateClicks || 0);
    const fromState = affiliates.reduce((sum, item) => sum + Number(item.clicks || 0), 0);
    const fromSession = Array.isArray(affiliateClicksLog) ? affiliateClicksLog.length : 0;
    return fromOverview + fromState + fromSession;
  }, [overview, affiliates, affiliateClicksLog]);

  const totalToolEvents = useMemo(() => {
    return (
      Number(overview?.toolEvents || 0) +
      (Array.isArray(recentToolIds) ? recentToolIds.length : 0)
    );
  }, [overview, recentToolIds]);

  const filteredAffiliates = useMemo(() => {
    const q = affSearch.trim().toLowerCase();
    return affiliates.filter((a) => {
      const catMatch = affCatFilter === "all" || a.category === affCatFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tag.toLowerCase().includes(q) ||
        a.url.toLowerCase().includes(q)
      );
    });
  }, [affiliates, affSearch, affCatFilter]);

  const filteredTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    return allTools.filter((t) => {
      const catMatch = toolCatFilter === "all" || t.category === toolCatFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        String(t?.name?.en || "").toLowerCase().includes(q) ||
        String(t?.name?.hi || "").toLowerCase().includes(q) ||
        String(t?.id || "").toLowerCase().includes(q)
      );
    });
  }, [allTools, toolSearch, toolCatFilter]);

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return categoryOptions;
    return categoryOptions.filter((c) => c.toLowerCase().includes(q));
  }, [categoryOptions, catSearch]);

  const effectiveUsers = useMemo(() => {
    const base =
      usersList.length > 0
        ? usersList
        : activeUser
        ? [
            {
              id: activeUser.id || activeUser._id || "current-admin",
              name: activeUser.name,
              email: activeUser.email,
              role: activeUser.role,
            },
          ]
        : [];
    const q = userSearch.trim().toLowerCase();
    return base.filter((u) => {
      const roleMatch = userRoleFilter === "all" || (u.role || "user") === userRoleFilter;
      if (!roleMatch) return false;
      if (!q) return true;
      return (
        String(u.name || "").toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        String(u.role || "").toLowerCase().includes(q)
      );
    });
  }, [usersList, activeUser, userSearch, userRoleFilter]);

  const filteredMessages = useMemo(() => {
    const q = msgSearch.trim().toLowerCase();
    return messagesList
      .map((m, idx) => {
        const key = m._id || m.id || `${m.email}-${idx}`;
        const isRead = readMsgIds.includes(key);
        return { ...m, _key: key, _isRead: isRead };
      })
      .filter((m) => {
        if (msgStatusFilter === "read" && !m._isRead) return false;
        if (msgStatusFilter === "unread" && m._isRead) return false;
        if (!q) return true;
        return (
          String(m.name || "").toLowerCase().includes(q) ||
          String(m.email || "").toLowerCase().includes(q) ||
          String(m.subject || "").toLowerCase().includes(q) ||
          String(m.message || "").toLowerCase().includes(q)
        );
      });
  }, [messagesList, msgSearch, msgStatusFilter, readMsgIds]);

  const filteredSubscribers = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return subscribersList.filter((s) => {
      const mail = typeof s === "string" ? s : s.email || "";
      return !q || mail.toLowerCase().includes(q);
    });
  }, [subscribersList, subSearch]);

  if (activeUser?.role !== "admin") {
    return (
      <section className="auth-page-wrap">
        <div className="auth-card">
          <div className="action-row" style={{ justifyContent: "space-between", marginBottom: "16px" }}>
            <button type="button" className="clear-btn" onClick={onBackHome}>
              ← Back to Home
            </button>
          </div>

          <div className="action-row" style={{ marginBottom: "12px" }}>
            <BrandLogo size={40} variant="admin" />
            <span className="auth-badge admin" style={{ margin: 0 }}>
              ADMIN PORTAL
            </span>
          </div>

          <h2 style={{ margin: "0 0 6px", fontSize: "1.4rem" }}>Admin Login</h2>
          <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: "0.9rem" }}>
            Admin dashboard aur management controls access karne ke liye login karein.
          </p>

          <form onSubmit={handleAdminLogin}>
            <div className="form-group">
              <label>Admin Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@globaltechtools.com"
              />
            </div>

            <div className="form-group">
              <label>Admin Password *</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && <p className="error-text">{error}</p>}
            {successMsg && <p className="form-status">{successMsg}</p>}

            <button
              type="submit"
              className="submit-btn"
              disabled={authLoading}
              style={{ width: "100%", marginTop: "6px" }}
            >
              {authLoading ? "Verifying..." : "Login to Admin Dashboard"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const sidebarItems = [
    { id: "overview", label: "Overview", count: overview?.usersCount ?? 1 },
    { id: "analytics", label: "Analytics", count: null },
    { id: "affiliates", label: "Affiliates", count: affiliates.length },
    { id: "tools", label: "Tools", count: allTools.length },
    { id: "categories", label: "Categories", count: categoryOptions.length },
    { id: "users", label: "Users", count: effectiveUsers.length },
    { id: "messages", label: "Messages", count: messagesList.length || overview?.unreadMessages || 0 },
    { id: "subscribers", label: "Subscribers", count: subscribersList.length || overview?.subscribersCount || 0 },
    { id: "settings", label: "Settings", count: null },
  ];

  return (
    <section className="admin-shell">
      <div className="container">
        <div className="admin-hero">
          <div className="action-row">
            <BrandLogo size={48} variant="admin" />
            <div>
              <span className="pill-badge">ADMIN DASHBOARD</span>
              <h1>Global Tech Tools — Admin Panel</h1>
              <p>
                Signed in as <strong>{activeUser.name}</strong> ({activeUser.email}) • {syncMsg || "Connected"}
              </p>
            </div>
          </div>

          <div className="action-row">
            <button type="button" className="clear-btn" onClick={onBackHome}>
              ← Back to Website
            </button>
            <button type="button" className="submit-btn" onClick={fetchAdminData} disabled={dataLoading}>
              {dataLoading ? "Refreshing..." : "Refresh Stats"}
            </button>
            <button
              type="button"
              className="clear-btn"
              style={{
                background: "var(--danger-soft)",
                color: "var(--danger)",
                borderColor: "transparent",
              }}
              onClick={handleAdminLogoutClick}
            >
              Logout
            </button>
          </div>
        </div>

        <div className="admin-workspace">
          <aside className="admin-sidebar">
            <div className="admin-sidebar-title">Admin Menu</div>
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-btn ${activeSideTab === item.id ? "active" : ""}`}
                onClick={() => setActiveSideTab(item.id)}
              >
                <span>{item.label}</span>
                {item.count !== null && <span className="sidebar-count">{item.count}</span>}
              </button>
            ))}
          </aside>

          <div className="admin-content">
            {activeSideTab === "overview" && (
              <div>
                <div className="section-header" style={{ marginBottom: "14px" }}>
                  <h2>Dashboard Overview</h2>
                  <span className="section-meta">{lang === "en" ? "Live Metrics" : "Live Metrics"}</span>
                </div>

                <div className="stats-grid">
                  <div className="stat-box">
                    <strong>{overview?.usersCount ?? 1}</strong>
                    <span>Total Users</span>
                  </div>
                  <div className="stat-box">
                    <strong>{overview?.unreadMessages ?? 0}</strong>
                    <span>Unread Messages</span>
                  </div>
                  <div className="stat-box">
                    <strong>{subscribersList.length || overview?.subscribersCount || 0}</strong>
                    <span>Subscribers</span>
                  </div>
                  <div className="stat-box">
                    <strong>{totalAffiliateClicks}</strong>
                    <span>Affiliate Clicks ({affiliates.length} links)</span>
                  </div>
                  <div className="stat-box">
                    <strong>{allTools.length}</strong>
                    <span>Active Tools ({totalToolEvents} events)</span>
                  </div>
                </div>

                <div className="action-row" style={{ marginTop: "20px" }}>
                  <button
                    type="button"
                    className="submit-btn"
                    onClick={() => setActiveSideTab("analytics")}
                  >
                    View Analytics
                  </button>
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setActiveSideTab("affiliates")}
                  >
                    Manage Affiliates
                  </button>
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setActiveSideTab("tools")}
                  >
                    Manage Tools
                  </button>
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setActiveSideTab("categories")}
                  >
                    Manage Categories
                  </button>
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setActiveSideTab("users")}
                  >
                    Manage Users
                  </button>
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setActiveSideTab("messages")}
                  >
                    Manage Messages
                  </button>
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setActiveSideTab("subscribers")}
                  >
                    Manage Subscribers
                  </button>
                </div>

                {recentToolIds && recentToolIds.length > 0 && (
                  <div style={{ marginTop: "20px" }}>
                    <h3 style={{ fontSize: "1rem", marginBottom: "8px" }}>Recent Opened Tools</h3>
                    <div className="action-row">
                      {recentToolIds.map((id) => (
                        <span key={id} className="pill-badge">
                          {id}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeSideTab === "analytics" && (
              <div>
                <div className="action-row" style={{ marginBottom: "14px" }}>
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setActiveSideTab("overview")}
                  >
                    ← Back
                  </button>
                </div>
                <AdminChartsPanel analytics={analyticsSeries} />
              </div>
            )}

            {activeSideTab === "affiliates" && (
              <div>
                <div className="section-header" style={{ marginBottom: "10px" }}>
                  <div className="action-row">
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => setActiveSideTab("overview")}
                    >
                      ← Back
                    </button>
                    <h2 style={{ margin: 0 }}>Affiliate Manager</h2>
                  </div>
                  <span className="section-meta">
                    {affiliates.length} Links • {totalAffiliateClicks} Clicks
                  </span>
                </div>

                <form
                  onSubmit={handleSaveAffiliate}
                  style={{
                    background: "var(--surface-alt)",
                    border: "1px solid var(--border)",
                    borderRadius: "14px",
                    padding: "16px",
                    marginBottom: "18px",
                  }}
                >
                  <div className="two-col-inputs">
                    <div className="form-group">
                      <label>Partner / Product Name *</label>
                      <input
                        type="text"
                        required
                        value={affName}
                        onChange={(e) => setAffName(e.target.value)}
                        placeholder="e.g. Namecheap Domain"
                      />
                    </div>

                    <div className="form-group">
                      <label>Category *</label>
                      <select
                        className="select-input"
                        value={affCategory}
                        onChange={(e) => setAffCategory(e.target.value)}
                      >
                        {categoryOptions.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Affiliate URL *</label>
                      <input
                        type="text"
                        required
                        value={affUrl}
                        onChange={(e) => setAffUrl(e.target.value)}
                        placeholder="https://example.com/?ref=atul"
                      />
                    </div>

                    <div className="form-group">
                      <label>Badge / Tag</label>
                      <input
                        type="text"
                        value={affTag}
                        onChange={(e) => setAffTag(e.target.value)}
                        placeholder="Recommended"
                      />
                    </div>
                  </div>

                  {affNotice && <p className="form-status">{affNotice}</p>}

                  <div className="action-row">
                    <button type="submit" className="submit-btn">
                      {editingAffId ? "Update Affiliate" : "Add Affiliate"}
                    </button>
                    <button type="button" className="clear-btn" onClick={resetAffiliateForm}>
                      Reset Form
                    </button>
                  </div>
                </form>

                <div className="action-row" style={{ marginBottom: "14px" }}>
                  <input
                    type="text"
                    className="select-input"
                    style={{ maxWidth: "260px" }}
                    value={affSearch}
                    onChange={(e) => setAffSearch(e.target.value)}
                    placeholder="Search affiliate..."
                  />
                  <select
                    className="select-input"
                    style={{ maxWidth: "220px" }}
                    value={affCatFilter}
                    onChange={(e) => setAffCatFilter(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredAffiliates.length === 0 ? (
                  <StatusState
                    type="no-results"
                    title="No affiliates match filter"
                    actionLabel="Reset Filter"
                    onAction={() => {
                      setAffSearch("");
                      setAffCatFilter("all");
                    }}
                  />
                ) : (
                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Partner</th>
                          <th>Category</th>
                          <th>Tag</th>
                          <th>Clicks</th>
                          <th>URL</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAffiliates.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <strong>{item.name}</strong>
                            </td>
                            <td>{item.category}</td>
                            <td>
                              <span className="pill-badge">{item.tag}</span>
                            </td>
                            <td>
                              <strong>{Number(item.clicks || 0)}</strong>
                            </td>
                            <td style={{ maxWidth: "200px", wordBreak: "break-all" }}>
                              <a href={item.url} target="_blank" rel="noreferrer">
                                {item.url}
                              </a>
                            </td>
                            <td>
                              <div className="action-row">
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleIncrementAffiliateClick(item.id)}
                                >
                                  +1 Click
                                </button>
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleStartEditAffiliate(item)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleCopyText(item.url, "URL")}
                                >
                                  Copy
                                </button>
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleDeleteAffiliate(item.id)}
                                >
                                  Delete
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
            )}

            {activeSideTab === "tools" && (
              <div>
                <div className="section-header" style={{ marginBottom: "14px" }}>
                  <div className="action-row">
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => setActiveSideTab("overview")}
                    >
                      ← Back
                    </button>
                    <h2 style={{ margin: 0 }}>Tools Directory</h2>
                  </div>
                  <span className="section-meta">{filteredTools.length} Tools</span>
                </div>

                <div className="action-row" style={{ marginBottom: "14px" }}>
                  <input
                    type="text"
                    className="select-input"
                    style={{ maxWidth: "260px" }}
                    value={toolSearch}
                    onChange={(e) => setToolSearch(e.target.value)}
                    placeholder="Search tool..."
                  />
                  <select
                    className="select-input"
                    style={{ maxWidth: "220px" }}
                    value={toolCatFilter}
                    onChange={(e) => setToolCatFilter(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {toolNotice && <p className="form-status">{toolNotice}</p>}

                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tool Name</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTools.slice(0, 60).map((t) => {
                        const isDisabled = disabledToolIds.includes(t.id);
                        const toolUrl = `${window.location.origin}/tools/${t.id}`;
                        return (
                          <tr key={t.id}>
                            <td>
                              <strong>{t.name?.[lang] || t.name?.en || t.id}</strong>
                            </td>
                            <td>{t.category}</td>
                            <td>
                              <span className="pill-badge">
                                {isDisabled ? "Disabled" : "Active"}
                              </span>
                            </td>
                            <td>
                              <div className="action-row">
                                <a
                                  href={toolUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="clear-btn"
                                >
                                  Open ↗
                                </a>
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleCopyText(toolUrl, "Tool URL")}
                                >
                                  Copy Link
                                </button>
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleToggleToolActive(t.id)}
                                >
                                  {isDisabled ? "Enable" : "Disable"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeSideTab === "categories" && (
              <div>
                <div className="section-header" style={{ marginBottom: "14px" }}>
                  <div className="action-row">
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => setActiveSideTab("overview")}
                    >
                      ← Back
                    </button>
                    <h2 style={{ margin: 0 }}>Categories Manager</h2>
                  </div>
                  <span className="section-meta">{filteredCategories.length} Categories</span>
                </div>

                <form onSubmit={handleAddCategory} className="action-row" style={{ marginBottom: "14px" }}>
                  <input
                    type="text"
                    className="select-input"
                    style={{ maxWidth: "260px" }}
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="New category name..."
                  />
                  <button type="submit" className="submit-btn">
                    Add Category
                  </button>
                  <input
                    type="text"
                    className="select-input"
                    style={{ maxWidth: "220px" }}
                    value={catSearch}
                    onChange={(e) => setCatSearch(e.target.value)}
                    placeholder="Filter categories..."
                  />
                </form>

                {catNotice && <p className="form-status">{catNotice}</p>}

                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Category Name</th>
                        <th>Type</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCategories.map((cat) => {
                        const isCustom = customCategories.includes(cat);
                        return (
                          <tr key={cat}>
                            <td>
                              <strong>{cat}</strong>
                            </td>
                            <td>
                              <span className="pill-badge">{isCustom ? "Custom" : "Core"}</span>
                            </td>
                            <td>
                              {isCustom ? (
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleRemoveCustomCategory(cat)}
                                >
                                  Remove
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleCopyText(cat, "Category")}
                                >
                                  Copy Name
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeSideTab === "users" && (
              <div>
                <div className="section-header" style={{ marginBottom: "14px" }}>
                  <div className="action-row">
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => setActiveSideTab("overview")}
                    >
                      ← Back
                    </button>
                    <h2 style={{ margin: 0 }}>Users Management</h2>
                  </div>
                  <span className="section-meta">{effectiveUsers.length} Users</span>
                </div>

                <div className="action-row" style={{ marginBottom: "14px" }}>
                  <input
                    type="text"
                    className="select-input"
                    style={{ maxWidth: "260px" }}
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or email..."
                  />
                  <select
                    className="select-input"
                    style={{ maxWidth: "160px" }}
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                  >
                    <option value="all">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="user">User</option>
                  </select>
                  <button type="button" className="submit-btn" onClick={fetchAdminData}>
                    Refresh Users
                  </button>
                </div>

                {userNotice && <p className="form-status">{userNotice}</p>}

                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {effectiveUsers.map((u, i) => {
                        const currentRole = u.role || "user";
                        return (
                          <tr key={u._id || u.id || i}>
                            <td>
                              <strong>{u.name}</strong>
                            </td>
                            <td>{u.email}</td>
                            <td>
                              <span className="pill-badge">{currentRole}</span>
                            </td>
                            <td>
                              <div className="action-row">
                                <select
                                  className="select-input"
                                  style={{ width: "auto", padding: "6px 10px" }}
                                  value={currentRole}
                                  onChange={(e) => handleChangeUserRole(u, e.target.value)}
                                >
                                  <option value="user">user</option>
                                  <option value="admin">admin</option>
                                </select>
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleCopyText(u.email, "Email")}
                                >
                                  Copy Email
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeSideTab === "messages" && (
              <div>
                <div className="section-header" style={{ marginBottom: "14px" }}>
                  <div className="action-row">
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => setActiveSideTab("overview")}
                    >
                      ← Back
                    </button>
                    <h2 style={{ margin: 0 }}>Messages Inbox</h2>
                  </div>
                  <span className="section-meta">{filteredMessages.length} Shown</span>
                </div>

                <div className="action-row" style={{ marginBottom: "14px" }}>
                  <input
                    type="text"
                    className="select-input"
                    style={{ maxWidth: "260px" }}
                    value={msgSearch}
                    onChange={(e) => setMsgSearch(e.target.value)}
                    placeholder="Search messages..."
                  />
                  <select
                    className="select-input"
                    style={{ maxWidth: "160px" }}
                    value={msgStatusFilter}
                    onChange={(e) => setMsgStatusFilter(e.target.value)}
                  >
                    <option value="all">All Messages</option>
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                  </select>
                  <button type="button" className="submit-btn" onClick={fetchAdminData}>
                    Refresh
                  </button>
                </div>

                {msgNotice && <p className="form-status">{msgNotice}</p>}

                {filteredMessages.length === 0 ? (
                  <StatusState
                    type="empty"
                    title="No messages found"
                    description="Contact form se message submit karke Refresh dabayein."
                    actionLabel="Refresh"
                    onAction={fetchAdminData}
                  />
                ) : (
                  <div style={{ display: "grid", gap: "12px" }}>
                    {filteredMessages.map((m, idx) => (
                      <div key={m._key || idx} className="info-card">
                        <div className="action-row" style={{ justifyContent: "space-between" }}>
                          <div>
                            <strong>{m.name}</strong> ({m.email}) —{" "}
                            <span className="pill-badge">{m._isRead ? "Read" : "Unread"}</span>
                            <div style={{ fontWeight: 600, marginTop: "4px" }}>{m.subject}</div>
                          </div>
                          <div className="action-row">
                            <button
                              type="button"
                              className="clear-btn"
                              onClick={() => handleToggleMessageRead(m._key)}
                            >
                              {m._isRead ? "Mark Unread" : "Mark Read"}
                            </button>
                            <button
                              type="button"
                              className="clear-btn"
                              onClick={() => handleCopyText(m.email, "Sender Email")}
                            >
                              Copy Email
                            </button>
                            <button
                              type="button"
                              className="clear-btn"
                              onClick={() => handleDeleteMessage(m._key)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <p style={{ margin: "8px 0 0" }}>{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSideTab === "subscribers" && (
              <div>
                <div className="section-header" style={{ marginBottom: "14px" }}>
                  <div className="action-row">
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => setActiveSideTab("overview")}
                    >
                      ← Back
                    </button>
                    <h2 style={{ margin: 0 }}>Subscribers</h2>
                  </div>
                  <span className="section-meta">
                    Total: {subscribersList.length || overview?.subscribersCount || 0}
                  </span>
                </div>

                <div className="action-row" style={{ marginBottom: "14px" }}>
                  <input
                    type="text"
                    className="select-input"
                    style={{ maxWidth: "260px" }}
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    placeholder="Search subscriber email..."
                  />
                  <button type="button" className="submit-btn" onClick={fetchAdminData}>
                    Refresh
                  </button>
                  <button type="button" className="clear-btn" onClick={handleExportSubscribersCsv}>
                    Export CSV
                  </button>
                </div>

                {subNotice && <p className="form-status">{subNotice}</p>}

                {filteredSubscribers.length === 0 ? (
                  <StatusState
                    type="empty"
                    title="No subscribers yet"
                    description="Newsletter subscribers list abhi khaali hai."
                    actionLabel="Refresh"
                    onAction={fetchAdminData}
                  />
                ) : (
                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Email</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSubscribers.map((s, idx) => {
                          const subEmail = typeof s === "string" ? s : s.email;
                          return (
                            <tr key={subEmail || idx}>
                              <td>
                                <strong>{subEmail}</strong>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="clear-btn"
                                  onClick={() => handleCopyText(subEmail, "Subscriber Email")}
                                >
                                  Copy Email
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeSideTab === "settings" && (
              <div>
                <div className="section-header" style={{ marginBottom: "14px" }}>
                  <div className="action-row">
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => setActiveSideTab("overview")}
                    >
                      ← Back
                    </button>
                    <h2 style={{ margin: 0 }}>Admin Settings & Backup</h2>
                  </div>
                  <span className="section-meta">{API_BASE}</span>
                </div>

                <form onSubmit={handleSaveSettings}>
                  <div className="form-group">
                    <label>Admin Notes</label>
                    <textarea
                      rows={4}
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      placeholder="Write admin notes or tasks..."
                    />
                  </div>

                  {settingsNotice && <p className="form-status">{settingsNotice}</p>}

                  <div className="action-row">
                    <button type="submit" className="submit-btn">
                      Save Notes
                    </button>
                    <button type="button" className="clear-btn" onClick={handleExportBackup}>
                      Export Backup (JSON)
                    </button>
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => importInputRef.current?.click()}
                    >
                      Import Backup
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json"
                      style={{ display: "none" }}
                      onChange={handleImportBackup}
                    />
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => handleCopyText(API_BASE, "API Base URL")}
                    >
                      Copy API URL
                    </button>
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() =>
                        handleCopyText(window.localStorage.getItem("gtt_token") || "", "JWT Token")
                      }
                    >
                      Copy Token
                    </button>
                    <button
                      type="button"
                      className="clear-btn"
                      onClick={() => {
                        setAffiliates(DEFAULT_AFFILIATES);
                        setCustomCategories([]);
                        setDisabledToolIds([]);
                        setSettingsNotice("Default data restore ho gaya.");
                      }}
                    >
                      Reset Defaults
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}