import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Download,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import AdminChartsPanel from "../components/AdminChartsPanel";
import StatusState from "../components/StatusState";
import AdminToolsSection from "../components/admin/AdminToolsSection";
import AdminBlogSection from "../components/admin/AdminBlogSection";
import AdminMonetizationSection from "../components/admin/AdminMonetizationSection";
import AdminOperationsSection from "../components/admin/AdminOperationsSection";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EXTRA_TABS = [
  { id: "tools", label: "Tools" },
  { id: "categories", label: "Categories" },
  { id: "blog", label: "Blog" },
  { id: "affiliates", label: "Affiliates" },
  { id: "ads", label: "Ads" },
  { id: "messages", label: "Messages" },
  { id: "newsletter", label: "Newsletter" },
  { id: "languages", label: "Languages" },
  { id: "seo", label: "SEO" },
  { id: "media", label: "Media" },
  { id: "notifications", label: "Notifications" },
  { id: "settings", label: "Settings" },
  { id: "profile", label: "Profile" },
];

export default function AdminDashboardPage({
  user,
  lang = "en",
  theme = "light",
  onBackHome,
  onLogout,
}) {
  const isHi = lang === "hi";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  const getToken = () =>
    typeof window !== "undefined" ? window.localStorage.getItem("gtt_token") || "" : "";

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    const token = getToken();

    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const [ovRes, usersRes, logsRes] = await Promise.all([
        fetch(`${API_BASE}/admin/overview`, { headers, credentials: "include" }),
        fetch(`${API_BASE}/admin/users`, { headers, credentials: "include" }),
        fetch(`${API_BASE}/admin/logs`, { headers, credentials: "include" }),
      ]);

      const ovData = await ovRes.json().catch(() => ({}));
      if (!ovRes.ok) {
        setError(
          ovData?.message ||
            (isHi
              ? "एडमिन डेटा लोड नहीं हो सका। कृपया लॉगिन जांचें।"
              : "Failed to load admin overview. Verify your admin session.")
        );
        setLoading(false);
        return;
      }

      setOverview(ovData);

      if (usersRes.ok) {
        const uData = await usersRes.json().catch(() => ({}));
        setUsers(Array.isArray(uData.users) ? uData.users : []);
      }

      if (logsRes.ok) {
        const lData = await logsRes.json().catch(() => ({}));
        setLogs(Array.isArray(lData.logs) ? lData.logs : []);
      }
    } catch {
      setError(
        isHi
          ? "बैकएंड सर्वर से कनेक्ट नहीं हो सका।"
          : "Could not connect to backend server."
      );
    } finally {
      setLoading(false);
    }
  }, [isHi]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleRoleChange = async (targetUserId, nextRole) => {
    const token = getToken();
    try {
      const res = await fetch(`${API_BASE}/admin/users/${targetUserId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ role: nextRole }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u._id === targetUserId ? { ...u, role: nextRole } : u))
        );
      }
    } catch {
      // Keep UI state on network error
    }
  };

  const handleExportCsv = async () => {
    const token = getToken();
    try {
      const res = await fetch(`${API_BASE}/admin/export/usage.csv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: "include",
      });
      if (!res.ok) return;
      const csvText = await res.text();
      const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tool-usage-report.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore export error
    }
  };

  const m = overview?.metrics || overview?.data?.metrics || overview || {};

  return (
    <main className="section" data-theme={theme}>
      <div className="container">
        <div className="action-row" style={{ marginBottom: "18px" }}>
          <button
            type="button"
            className="back-btn"
            style={{ marginBottom: 0 }}
            onClick={() => onBackHome?.()}
          >
            <ArrowLeft size={16} />
            <span>{isHi ? "होम पर वापस जाएं" : "Back to Home"}</span>
          </button>

          <button type="button" className="clear-btn" onClick={fetchAdminData}>
            <RefreshCw size={15} />
            <span>{isHi ? "रिफ्रेश" : "Refresh"}</span>
          </button>

          <button type="button" className="clear-btn" onClick={handleExportCsv}>
            <Download size={15} />
            <span>{isHi ? "यूसेज CSV एक्सपोर्ट" : "Export Usage CSV"}</span>
          </button>

          {typeof onLogout === "function" && (
            <button type="button" className="clear-btn" onClick={() => onLogout()}>
              <span>{isHi ? "लॉगआउट" : "Sign Out"}</span>
            </button>
          )}
        </div>

        <div className="section-header">
          <div>
            <h1 style={{ margin: 0, fontSize: "1.65rem" }}>
              <ShieldCheck size={20} className="inline-icon" />{" "}
              <span>{isHi ? "एडमिन डैशबोर्ड" : "Admin Control Panel"}</span>
            </h1>
            <p className="blog-meta" style={{ marginTop: "4px" }}>
              {user?.email ? `${user.email} • Role: ${user.role || "admin"}` : ""}
            </p>
          </div>
        </div>

        <div className="action-row" style={{ marginBottom: "18px", flexWrap: "wrap" }}>
          <button
            type="button"
            className={activeTab === "overview" ? "submit-btn" : "clear-btn"}
            onClick={() => setActiveTab("overview")}
          >
            {isHi ? "ओवरव्यू व चार्ट्स" : "Overview & Charts"}
          </button>
          <button
            type="button"
            className={activeTab === "users" ? "submit-btn" : "clear-btn"}
            onClick={() => setActiveTab("users")}
          >
            <Users size={15} />
            <span>{isHi ? "यूज़र्स" : "Users"}</span>
          </button>
          <button
            type="button"
            className={activeTab === "logs" ? "submit-btn" : "clear-btn"}
            onClick={() => setActiveTab("logs")}
          >
            {isHi ? "एडमिन लॉग्स" : "Audit Logs"}
          </button>

          {EXTRA_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? "submit-btn" : "clear-btn"}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <StatusState
            variant="loading"
            title={isHi ? "डैशबोर्ड लोड हो रहा है..." : "Loading admin dashboard..."}
          />
        ) : error ? (
          <StatusState
            variant="error"
            title={isHi ? "डेटा प्राप्त नहीं हो सका" : "Unable to Load Admin Data"}
            description={error}
            actionLabel={isHi ? "पुनः प्रयास करें" : "Retry"}
            onAction={fetchAdminData}
          />
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-box">
                <strong>{m.totalUsers ?? m.usersCount ?? 0}</strong>
                <span>{isHi ? "कुल यूज़र्स" : "Total Users"}</span>
              </div>
              <div className="stat-box">
                <strong>{m.totalTools ?? 0}</strong>
                <span>{isHi ? "डेटाबेस टूल्स" : "DB Tools"}</span>
              </div>
              <div className="stat-box">
                <strong>{m.totalPosts ?? 0}</strong>
                <span>{isHi ? "ब्लॉग लेख" : "Blog Posts"}</span>
              </div>
              <div className="stat-box">
                <strong>{m.totalToolRuns ?? m.toolEvents ?? 0}</strong>
                <span>{isHi ? "कुल टूल रन" : "Total Tool Runs"}</span>
              </div>
              <div className="stat-box">
                <strong>{m.totalAffiliateClicks ?? m.affiliateClicks ?? 0}</strong>
                <span>{isHi ? "एफिलिएट क्लिक" : "Affiliate Clicks"}</span>
              </div>
              <div className="stat-box">
                <strong>{m.unreadFeedback ?? m.unreadMessages ?? 0}</strong>
                <span>{isHi ? "नए फ़ीडबैक" : "New Feedback"}</span>
              </div>
            </div>

            {activeTab === "overview" && (
              <AdminChartsPanel
                lang={lang}
                dailyUsage={overview?.series?.dailyUsage || []}
                dailyClicks={overview?.series?.dailyClicks || []}
                topTools={overview?.topTools || []}
                onRetry={fetchAdminData}
              />
            )}

            {activeTab === "users" && (
              <div className="info-card" style={{ marginTop: "18px" }}>
                <h3>{isHi ? "पंजीकृत यूज़र्स" : "Registered Users"}</h3>
                {users.length === 0 ? (
                  <p className="blog-meta">
                    {isHi ? "कोई यूज़र रिकॉर्ड नहीं मिला।" : "No user records found."}
                  </p>
                ) : (
                  <ul className="detail-list">
                    {users.map((u) => (
                      <li
                        key={u._id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "12px",
                          flexWrap: "wrap",
                          padding: "8px 0",
                          borderBottom: "1px solid var(--border)",
                        }}
                      >
                        <div>
                          <strong>{u.name || "User"}</strong> — <span>{u.email}</span>
                        </div>
                        <select
                          className="select-input"
                          style={{ width: "auto" }}
                          value={u.role || "user"}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        >
                          <option value="user">user</option>
                          <option value="editor">editor</option>
                          <option value="admin">admin</option>
                          <option value="super_admin">super_admin</option>
                        </select>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === "logs" && (
              <div className="info-card" style={{ marginTop: "18px" }}>
                <h3>{isHi ? "हाल के एडमिन कार्य लॉग्स" : "Recent Admin Activity Logs"}</h3>
                {logs.length === 0 ? (
                  <p className="blog-meta">
                    {isHi ? "कोई एडमिन लॉग उपलब्ध नहीं है।" : "No admin logs recorded yet."}
                  </p>
                ) : (
                  <ul className="detail-list">
                    {logs.map((entry) => (
                      <li key={entry._id} style={{ padding: "6px 0" }}>
                        <strong>{entry.action}</strong> ({entry.resourceType}
                        {entry.resourceId ? `: ${entry.resourceId}` : ""}) —{" "}
                        <span>{entry.adminEmail || "Admin"}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === "tools" && (
              <div style={{ marginTop: "18px" }}>
                <AdminToolsSection />
              </div>
            )}

            {activeTab === "blog" && (
              <div style={{ marginTop: "18px" }}>
                <AdminBlogSection />
              </div>
            )}

            {(activeTab === "affiliates" || activeTab === "ads") && (
              <div style={{ marginTop: "18px" }}>
                <AdminMonetizationSection
                  initialMode={activeTab === "ads" ? "ads" : "affiliates"}
                />
              </div>
            )}

            {[
              "categories",
              "messages",
              "newsletter",
              "languages",
              "seo",
              "media",
              "notifications",
              "settings",
              "profile",
            ].includes(activeTab) && (
              <div style={{ marginTop: "18px" }}>
                <AdminOperationsSection
                  section={activeTab}
                  adminUser={user}
                  onNotificationsUpdated={fetchAdminData}
                />
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}