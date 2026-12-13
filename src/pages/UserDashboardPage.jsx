import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Clock,
  LogOut,
  Moon,
  Sun,
  Trash2,
  User,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function localize(field, lang, fallback = "") {
  if (!field) return fallback;
  if (typeof field === "string") return field;
  return field[lang] || field.en || field.hi || fallback;
}

export default function UserDashboardPage({
  user,
  lang = "en",
  theme = "light",
  tools = [],
  articles = [],
  favoriteToolIds = [],
  savedArticleIds = [],
  recentToolIds = [],
  onToggleFavorite,
  onToggleSaveArticle,
  onSelectTool,
  onSelectArticle,
  onChangeLang,
  onChangeTheme,
  onLogout,
  onBackHome,
}) {
  const isHi = lang === "hi";
  const [profileName, setProfileName] = useState(user?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [serverHistory, setServerHistory] = useState([]);

  useEffect(() => {
    setProfileName(user?.name || "");
  }, [user]);

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? window.localStorage.getItem("gtt_token") : "";
    if (!token || !user) return;

    let active = true;
    fetch(`${API_BASE}/user/profile`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.recentUsage)) {
          setServerHistory(data.recentUsage);
        }
      })
      .catch(() => {
        // Keep local fallback state when offline/unreached
      });

    return () => {
      active = false;
    };
  }, [user]);

  const safeTools = Array.isArray(tools) ? tools : [];
  const safeArticles = Array.isArray(articles) ? articles : [];

  const favoriteTools = safeTools.filter((t) => favoriteToolIds.includes(t.id));
  const savedArticles = safeArticles.filter((a) => savedArticleIds.includes(a.id));

  const recentTools =
    recentToolIds.length > 0
      ? recentToolIds
          .map((id) => safeTools.find((t) => t.id === id))
          .filter(Boolean)
      : serverHistory
          .map((item) => safeTools.find((t) => t.id === item.toolSlug))
          .filter(Boolean);

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");

    const cleanName = profileName.trim();
    if (!cleanName) {
      setErrorMsg(isHi ? "कृपया अपना नाम दर्ज करें।" : "Please enter your name.");
      return;
    }

    const token =
      typeof window !== "undefined" ? window.localStorage.getItem("gtt_token") : "";

    if (!token) {
      setStatusMsg(
        isHi
          ? "भाषा और थीम प्राथमिकताएं स्थानीय रूप से सेव हैं।"
          : "Language and theme preferences are saved locally."
      );
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch(`${API_BASE}/user/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({
          name: cleanName,
          preferredLanguage: lang,
          preferredTheme: theme,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(
          data?.message ||
            (isHi ? "प्रोफ़ाइल अपडेट नहीं हो सकी।" : "Could not update profile.")
        );
      } else {
        setStatusMsg(
          isHi
            ? "प्रोफ़ाइल और प्राथमिकताएं सेव हो गईं।"
            : "Profile and preferences saved."
        );
      }
    } catch {
      setErrorMsg(
        isHi
          ? "सर्वर से संपर्क नहीं हो सका।"
          : "Could not reach backend server."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <main className="section" data-theme={theme}>
      <div className="container">
        <div className="action-row" style={{ marginBottom: "18px" }}>
          <button type="button" className="back-btn" style={{ marginBottom: 0 }} onClick={() => onBackHome?.()}>
            <ArrowLeft size={16} />
            <span>{isHi ? "होम पर वापस जाएं" : "Back to Home"}</span>
          </button>

          {typeof onLogout === "function" && (
            <button type="button" className="clear-btn" onClick={() => onLogout()}>
              <LogOut size={15} />
              <span>{isHi ? "लॉगआउट" : "Sign Out"}</span>
            </button>
          )}
        </div>

        <div className="section-header">
          <div>
            <h1 style={{ margin: 0, fontSize: "1.65rem" }}>
              {isHi ? "यूज़र डैशबोर्ड" : "User Dashboard"}
            </h1>
            <p className="blog-meta" style={{ marginTop: "4px" }}>
              {user?.email
                ? `${user.name || "User"} • ${user.email}`
                : isHi
                ? "गेस्ट सेशन (ब्राउज़र डेटा सक्रिय)"
                : "Guest Session (Local browser state active)"}
            </p>
          </div>
        </div>

        <div className="stats-grid" style={{ marginBottom: "22px" }}>
          <div className="stat-box">
            <strong>{favoriteTools.length}</strong>
            <span>{isHi ? "सेव्ड टूल्स" : "Saved Tools"}</span>
          </div>
          <div className="stat-box">
            <strong>{savedArticles.length}</strong>
            <span>{isHi ? "सेव्ड लेख" : "Saved Articles"}</span>
          </div>
          <div className="stat-box">
            <strong>{recentTools.length}</strong>
            <span>{isHi ? "हाल के टूल्स" : "Recent Tools"}</span>
          </div>
        </div>

        <div className="two-col" style={{ marginBottom: "24px" }}>
          <form className="info-card" onSubmit={handleSavePreferences}>
            <div className="tool-top">
              <span className="tool-tag">
                <User size={14} className="inline-icon" />{" "}
                <span>{isHi ? "प्रोफ़ाइल व प्राथमिकताएं" : "Profile & Preferences"}</span>
              </span>
            </div>

            <div className="form-group" style={{ marginTop: "12px" }}>
              <label htmlFor="dash-name">{isHi ? "नाम" : "Display Name"}</label>
              <input
                id="dash-name"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder={isHi ? "अपना नाम लिखें" : "Your name"}
              />
            </div>

            <div className="action-row" style={{ marginBottom: "14px" }}>
              <button
                type="button"
                className="clear-btn"
                onClick={() => onChangeLang?.(lang === "en" ? "hi" : "en")}
              >
                <span>
                  {isHi ? "भाषा: हिंदी (English में बदलें)" : "Language: EN (Switch to HI)"}
                </span>
              </button>

              <button
                type="button"
                className="clear-btn"
                onClick={() => onChangeTheme?.(theme === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                <span>{theme === "dark" ? "Light Theme" : "Dark Theme"}</span>
              </button>
            </div>

            <button type="submit" className="submit-btn" disabled={savingProfile}>
              <span>
                {savingProfile
                  ? isHi
                    ? "सेव हो रहा है..."
                    : "Saving..."
                  : isHi
                  ? "प्राथमिकताएं सेव करें"
                  : "Save Preferences"}
              </span>
            </button>

            {errorMsg && <div className="error-text" role="alert">{errorMsg}</div>}
            {statusMsg && <div className="form-status" role="status">{statusMsg}</div>}
          </form>

          <article className="info-card">
            <div className="tool-top">
              <span className="tool-tag">
                <Clock size={14} className="inline-icon" />{" "}
                <span>{isHi ? "हाल ही में इस्तेमाल किए गए टूल्स" : "Recently Used Tools"}</span>
              </span>
            </div>

            {recentTools.length === 0 ? (
              <p className="blog-meta" style={{ marginTop: "12px" }}>
                {isHi
                  ? "अभी तक कोई टूल हाल ही में नहीं खोला गया है।"
                  : "No recently opened tools yet."}
              </p>
            ) : (
              <ul className="detail-list" style={{ marginTop: "12px" }}>
                {recentTools.slice(0, 8).map((tool) => (
                  <li key={tool.id}>
                    <a
                      href={`/tools/${tool.id}`}
                      className="tool-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTool?.(tool);
                      }}
                    >
                      <span>{localize(tool.name, lang, tool.id)}</span>
                      <ArrowUpRight size={15} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </div>

        <section className="section" aria-label={isHi ? "पसंदीदा टूल्स" : "Favorite Tools"}>
          <div className="section-header">
            <h2>
              <Bookmark size={18} className="inline-icon" />{" "}
              <span>{isHi ? "सेव्ड / पसंदीदा टूल्स" : "Saved Favorite Tools"}</span>
            </h2>
          </div>

          {favoriteTools.length === 0 ? (
            <div className="empty-state">
              <p>
                {isHi
                  ? "किसी भी टूल कार्ड पर 'Save' दबाकर यहाँ जोड़ें।"
                  : "Click 'Save' on any tool card to bookmark it here."}
              </p>
            </div>
          ) : (
            <div className="grid-tools">
              {favoriteTools.map((tool) => (
                <article key={tool.id} className="tool-card">
                  <div>
                    <span className="tool-tag">{tool.category}</span>
                    <h3>{localize(tool.name, lang, tool.id)}</h3>
                    <p>{localize(tool.desc, lang, "")}</p>
                  </div>
                  <div className="action-row">
                    <a
                      href={`/tools/${tool.id}`}
                      className="tool-link"
                      style={{ flex: 1 }}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTool?.(tool);
                      }}
                    >
                      <span>{isHi ? "टूल खोलें" : "Open Tool"}</span>
                      <ArrowUpRight size={16} />
                    </a>
                    {typeof onToggleFavorite === "function" && (
                      <button
                        type="button"
                        className="clear-btn"
                        onClick={() => onToggleFavorite(tool.id)}
                        title={isHi ? "हटाएं" : "Remove"}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="section" aria-label={isHi ? "सेव्ड लेख" : "Saved Articles"}>
          <div className="section-header">
            <h2>{isHi ? "सेव्ड ब्लॉग लेख" : "Saved Blog Articles"}</h2>
          </div>

          {savedArticles.length === 0 ? (
            <div className="empty-state">
              <p>
                {isHi
                  ? "अभी कोई ब्लॉग लेख सेव नहीं किया गया है।"
                  : "No saved blog articles yet."}
              </p>
            </div>
          ) : (
            <div className="grid-blog">
              {savedArticles.map((post) => (
                <article key={post.id} className="blog-card">
                  <div>
                    <h3>{localize(post.title, lang, post.id)}</h3>
                    <p>{localize(post.excerpt, lang, "")}</p>
                  </div>
                  <div className="action-row">
                    <a
                      href={`/blog/${post.id}`}
                      className="tool-link"
                      style={{ flex: 1 }}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectArticle?.(post);
                      }}
                    >
                      <span>{isHi ? "लेख पढ़ें" : "Read Article"}</span>
                      <ArrowUpRight size={16} />
                    </a>
                    {typeof onToggleSaveArticle === "function" && (
                      <button
                        type="button"
                        className="clear-btn"
                        onClick={() => onToggleSaveArticle(post.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}