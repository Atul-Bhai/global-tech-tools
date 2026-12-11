import { useEffect, useMemo, useState } from "react";
import { BLOG_POSTS, CATEGORIES, TOOLS, UI_TEXT } from "./data/toolsData";
import { LEGAL_PAGES } from "./data/legalData";
import { applyPageSeo } from "./utils/seo";
import Navbar from "./components/Navbar";
import HeroSearch from "./components/HeroSearch";
import CategoryGrid from "./components/CategoryGrid";
import ToolSection from "./components/ToolSection";
import BlogSection from "./components/BlogSection";
import ArticleDetailPage from "./components/ArticleDetailPage";
import AboutSection from "./components/AboutSection";
import ContactSection from "./components/ContactSection";
import AffiliateBanner from "./components/AffiliateBanner";
import Footer from "./components/Footer";
import ToolDetailPage from "./components/ToolDetailPage";
import LegalPage from "./components/LegalPage";

const LEGAL_ALIAS_MAP = {
  privacy: "privacy-policy",
  "privacy-policy": "privacy-policy",
  terms: "terms-and-conditions",
  "terms-and-conditions": "terms-and-conditions",
  disclaimer: "disclaimer",
  "cookie-policy": "cookie-policy",
  "affiliate-disclosure": "affiliate-disclosure",
  faq: "faq",
  "help-support": "help-support",
  sitemap: "sitemap",
  "not-found": "not-found",
};

const VALID_NAV_VIEWS = new Set([
  "home",
  "all-tools",
  "categories",
  "popular",
  "trending",
  "blog",
  "about",
  "contact",
]);

function getToolIdFromPath(pathname) {
  const match = pathname.match(/^\/tools\/([a-z0-9-]+)\/?$/i);
  return match ? match[1].toLowerCase() : null;
}

function getArticleIdFromPath(pathname) {
  const match = pathname.match(/^\/blog\/([a-z0-9-]+)\/?$/i);
  return match ? match[1].toLowerCase() : null;
}

function getLegalIdFromPath(pathname) {
  const clean = (pathname.replace(/\/+$/, "") || "/").toLowerCase();
  const legalMatch = clean.match(/^\/legal\/([a-z0-9-]+)$/);
  if (legalMatch && LEGAL_ALIAS_MAP[legalMatch[1]]) {
    return LEGAL_ALIAS_MAP[legalMatch[1]];
  }
  const slug = clean.replace(/^\//, "");
  if (LEGAL_ALIAS_MAP[slug]) {
    return LEGAL_ALIAS_MAP[slug];
  }
  return null;
}

function loadSavedSession() {
  try {
    const raw = window.localStorage.getItem("gtt_session_v1");
    return raw ? JSON.parse(raw) : { user: null, recentToolIds: [], affiliateClicks: [] };
  } catch {
    return { user: null, recentToolIds: [], affiliateClicks: [] };
  }
}

export default function App() {
  const initialSession = useMemo(() => loadSavedSession(), []);

  const [lang, setLang] = useState("en");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeNav, setActiveNav] = useState("home");

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // "login" | "signup" | "account"
  const [authEmail, setAuthEmail] = useState("");
  const [authName, setAuthName] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [sessionData, setSessionData] = useState(initialSession);

  const [selectedToolId, setSelectedToolId] = useState(() =>
    getToolIdFromPath(window.location.pathname)
  );
  const [selectedArticleId, setSelectedArticleId] = useState(() =>
    getArticleIdFromPath(window.location.pathname)
  );
  const [legalPageId, setLegalPageId] = useState(() =>
    getLegalIdFromPath(window.location.pathname)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem("gtt_session_v1", JSON.stringify(sessionData));
    } catch {
      // Ignore storage quota/privacy errors
    }
  }, [sessionData]);

  useEffect(() => {
    const handlePopState = () => {
      setSelectedToolId(getToolIdFromPath(window.location.pathname));
      setSelectedArticleId(getArticleIdFromPath(window.location.pathname));
      setLegalPageId(getLegalIdFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const text = UI_TEXT[lang] || UI_TEXT.en;

  const selectedTool = useMemo(
    () => TOOLS.find((t) => t.id === selectedToolId) || null,
    [selectedToolId]
  );
  const selectedArticle = useMemo(
    () => BLOG_POSTS.find((p) => p.id === selectedArticleId) || null,
    [selectedArticleId]
  );
  const selectedLegalPage = useMemo(() => {
    if (legalPageId) {
      return LEGAL_PAGES.find((p) => p.id === legalPageId) || null;
    }
    if ((selectedToolId && !selectedTool) || (selectedArticleId && !selectedArticle)) {
      return LEGAL_PAGES.find((p) => p.id === "not-found") || null;
    }
    return null;
  }, [legalPageId, selectedToolId, selectedTool, selectedArticleId, selectedArticle]);

  useEffect(() => {
    try {
      if (selectedTool) {
        applyPageSeo({
          title: `${selectedTool.name[lang]} — ${text.brand}`,
          description: selectedTool.desc[lang],
          canonicalPath: `/tools/${selectedTool.id}`,
        });
        return;
      }
      if (selectedArticle) {
        applyPageSeo({
          title: `${selectedArticle.title[lang]} — ${text.brand}`,
          description: selectedArticle.excerpt[lang],
          canonicalPath: `/blog/${selectedArticle.id}`,
        });
        return;
      }
      if (selectedLegalPage) {
        applyPageSeo({
          title: `${selectedLegalPage.title[lang]} — ${text.brand}`,
          description: selectedLegalPage.summary[lang],
          canonicalPath: `/legal/${selectedLegalPage.id}`,
        });
        return;
      }
      applyPageSeo({
        title: `${text.brand} — ${text.heroTitle}`,
        description: text.heroSubtitle,
        canonicalPath: "/",
      });
    } catch {
      // Ignore SEO helper errors on local preview
    }
  }, [selectedTool, selectedArticle, selectedLegalPage, lang, text]);

  const navigateToRootView = (targetViewId = "home", scrollTop = true) => {
    const safeView = VALID_NAV_VIEWS.has(targetViewId) ? targetViewId : "home";
    if (window.location.pathname !== "/") {
      window.history.pushState({}, "", "/");
    }
    setSelectedToolId(null);
    setSelectedArticleId(null);
    setLegalPageId(null);
    setActiveNav(safeView);

    window.setTimeout(() => {
      if (scrollTop) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 20);
  };

  const handleNavClick = (navId) => {
    if (navId === "home") {
      setSelectedCategory("all");
      setSearchQuery("");
      navigateToRootView("home", true);
      return;
    }
    if (navId === "all-tools") {
      setSelectedCategory("all");
      navigateToRootView("all-tools", true);
      return;
    }
    if (VALID_NAV_VIEWS.has(navId)) {
      navigateToRootView(navId, true);
      return;
    }
    navigateToRootView("home", true);
  };

  const handleSelectTool = (tool) => {
    if (!tool?.id) return;
    window.history.pushState({}, "", `/tools/${tool.id}`);
    setSelectedToolId(tool.id);
    setSelectedArticleId(null);
    setLegalPageId(null);
    setSessionData((prev) => {
      const nextRecent = [tool.id, ...(prev.recentToolIds || []).filter((id) => id !== tool.id)].slice(
        0,
        12
      );
      return { ...prev, recentToolIds: nextRecent };
    });
  };

  const handleSelectArticle = (article) => {
    if (!article?.id) return;
    window.history.pushState({}, "", `/blog/${article.id}`);
    setSelectedArticleId(article.id);
    setSelectedToolId(null);
    setLegalPageId(null);
  };

  const handleOpenLegal = (key) => {
    const resolvedId = LEGAL_ALIAS_MAP[key] || key;
    window.history.pushState({}, "", `/legal/${resolvedId}`);
    setLegalPageId(resolvedId);
    setSelectedToolId(null);
    setSelectedArticleId(null);
  };

  const handleAffiliateTrack = (partnerId) => {
    if (!partnerId) return;
    setSessionData((prev) => ({
      ...prev,
      affiliateClicks: [
        ...(prev.affiliateClicks || []),
        { partnerId, ts: new Date().toISOString() },
      ],
    }));
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const cleanEmail = authEmail.trim();
    if (!cleanEmail) {
      setAuthNotice(lang === "en" ? "Please enter your email address." : "कृपया अपना ईमेल दर्ज करें।");
      return;
    }
    const cleanName = authName.trim() || cleanEmail.split("@")[0];
    setSessionData((prev) => ({
      ...prev,
      user: {
        name: cleanName,
        email: cleanEmail,
        role: "member",
        updatedAt: new Date().toISOString(),
      },
    }));
    setAuthMode("account");
    setAuthNotice(
      lang === "en"
        ? "Profile saved locally for this browser session (ready for backend sync)."
        : "प्रोफ़ाइल इस ब्राउज़र सेशन में सेव हो गई है (बैकएंड कनेक्ट होने पर सिंक होगी)।"
    );
  };

  const handleLogout = () => {
    setSessionData((prev) => ({ ...prev, user: null }));
    setAuthMode("login");
    setAuthNotice("");
  };

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCategory = selectedCategory === "all" || tool.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        tool.name.en.toLowerCase().includes(q) ||
        tool.name.hi.toLowerCase().includes(q) ||
        tool.desc.en.toLowerCase().includes(q) ||
        tool.desc.hi.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const isFiltering = searchQuery.trim().length > 0 || selectedCategory !== "all";
  const popularTools = useMemo(() => TOOLS.filter((t) => t.section === "popular"), []);
  const trendingTools = useMemo(() => TOOLS.filter((t) => t.section === "trending"), []);
  const recentTools = useMemo(
    () => TOOLS.filter((t) => t.section === "recent").slice(0, 6),
    []
  );

  const renderDedicatedRootView = () => {
    if (activeNav === "all-tools") {
      return (
        <ToolSection
          id="all-tools"
          title={text.allToolsTitle}
          countLabel={`${TOOLS.length} ${lang === "en" ? "total" : "कुल"}`}
          tools={TOOLS}
          categories={CATEGORIES}
          lang={lang}
          openToolLabel={text.openTool}
          emptyText={text.noResults}
          onSelectTool={handleSelectTool}
        />
      );
    }

    if (activeNav === "categories") {
      return (
        <>
          <CategoryGrid
            id="categories"
            title={text.categoriesTitle}
            countLabel={text.categoriesCount}
            categories={CATEGORIES}
            selectedCategory={selectedCategory}
            lang={lang}
            onSelectCategory={(catId) =>
              setSelectedCategory((prev) => (prev === catId ? "all" : catId))
            }
          />
          {selectedCategory !== "all" && (
            <ToolSection
              id="category-tools"
              title={
                CATEGORIES.find((c) => c.id === selectedCategory)?.name?.[lang] ||
                text.filteredTitle
              }
              countLabel={`${filteredTools.length} ${lang === "en" ? "tools" : "टूल्स"}`}
              tools={filteredTools}
              categories={CATEGORIES}
              lang={lang}
              openToolLabel={text.openTool}
              emptyText={text.noResults}
              onSelectTool={handleSelectTool}
            />
          )}
        </>
      );
    }

    if (activeNav === "popular") {
      return (
        <ToolSection
          id="popular"
          title={text.popularTitle}
          countLabel={`${popularTools.length} ${lang === "en" ? "tools" : "टूल्स"}`}
          tools={popularTools}
          categories={CATEGORIES}
          lang={lang}
          openToolLabel={text.openTool}
          emptyText={text.noResults}
          onSelectTool={handleSelectTool}
        />
      );
    }

    if (activeNav === "trending") {
      return (
        <ToolSection
          id="trending"
          title={text.trendingTitle}
          countLabel={`${trendingTools.length} ${lang === "en" ? "tools" : "टूल्स"}`}
          tools={trendingTools}
          categories={CATEGORIES}
          lang={lang}
          openToolLabel={text.openTool}
          emptyText={text.noResults}
          onSelectTool={handleSelectTool}
        />
      );
    }

    if (activeNav === "blog") {
      return (
        <BlogSection
          id="blog"
          title={text.blogTitle}
          subtitle={text.blogSubtitle}
          readMoreLabel={text.readMore}
          lang={lang}
          onSelectArticle={handleSelectArticle}
        />
      );
    }

    if (activeNav === "about") {
      return <AboutSection id="about" lang={lang} text={text} totalToolsCount={TOOLS.length} />;
    }

    if (activeNav === "contact") {
      return <ContactSection id="contact" lang={lang} text={text} />;
    }

    // Default: Dedicated "home" view — shows ONLY Home content
    return (
      <>
        <HeroSearch
          badge={text.heroBadge}
          title={text.heroTitle}
          subtitle={text.heroSubtitle}
          placeholder={text.searchPlaceholder}
          searchBtnLabel={text.searchBtn}
          clearBtnLabel={text.clearBtn}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          onClear={() => setSearchQuery("")}
        />

        {isFiltering ? (
          <ToolSection
            id="filtered-tools"
            title={text.filteredTitle}
            countLabel={`${filteredTools.length} ${lang === "en" ? "tools" : "टूल्स"}`}
            tools={filteredTools}
            categories={CATEGORIES}
            lang={lang}
            openToolLabel={text.openTool}
            emptyText={text.noResults}
            onSelectTool={handleSelectTool}
          />
        ) : (
          <>
            <CategoryGrid
              id="categories"
              title={text.categoriesTitle}
              countLabel={text.categoriesCount}
              categories={CATEGORIES}
              selectedCategory={selectedCategory}
              lang={lang}
              onSelectCategory={(catId) =>
                setSelectedCategory((prev) => (prev === catId ? "all" : catId))
              }
            />

            <ToolSection
              id="popular"
              title={text.popularTitle}
              countLabel={`${popularTools.length} ${lang === "en" ? "tools" : "टूल्स"}`}
              tools={popularTools}
              categories={CATEGORIES}
              lang={lang}
              openToolLabel={text.openTool}
              emptyText={text.noResults}
              onSelectTool={handleSelectTool}
            />

            <ToolSection
              id="trending"
              title={text.trendingTitle}
              countLabel={`${trendingTools.length} ${lang === "en" ? "tools" : "टूल्स"}`}
              tools={trendingTools}
              categories={CATEGORIES}
              lang={lang}
              openToolLabel={text.openTool}
              emptyText={text.noResults}
              onSelectTool={handleSelectTool}
            />

            <ToolSection
              id="recent"
              title={text.recentTitle}
              countLabel={`${recentTools.length} ${lang === "en" ? "featured" : "प्रमुख"}`}
              tools={recentTools}
              categories={CATEGORIES}
              lang={lang}
              openToolLabel={text.openTool}
              emptyText={text.noResults}
              onSelectTool={handleSelectTool}
            />
          </>
        )}

        <AffiliateBanner lang={lang} onTrackClick={handleAffiliateTrack} />
      </>
    );
  };

  return (
    <div id="top" className="app-shell">
      <Navbar
        brand={text.brand}
        nav={text.nav}
        lang={lang}
        activeNav={activeNav}
        user={sessionData.user}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
        onNavigate={handleNavClick}
        onOpenLogin={() => {
          setAuthNotice("");
          setAuthMode(sessionData.user ? "account" : "login");
          setLoginModalOpen(true);
        }}
      />

      {selectedTool ? (
        <ToolDetailPage
          tool={selectedTool}
          allTools={TOOLS}
          categories={CATEGORIES}
          lang={lang}
          text={text}
          onBackHome={() => navigateToRootView("home", true)}
          onSelectTool={handleSelectTool}
        />
      ) : selectedArticle ? (
        <ArticleDetailPage
          article={selectedArticle}
          allArticles={BLOG_POSTS}
          lang={lang}
          text={text}
          onBackHome={() => navigateToRootView("home", true)}
          onBackBlog={() => navigateToRootView("blog", true)}
          onSelectArticle={handleSelectArticle}
        />
      ) : selectedLegalPage ? (
        <LegalPage
          page={selectedLegalPage}
          allPages={LEGAL_PAGES}
          lang={lang}
          text={text}
          onBackHome={() => navigateToRootView("home", true)}
          onSelectLegal={handleOpenLegal}
        />
      ) : (
        <main>{renderDedicatedRootView()}</main>
      )}

      {loginModalOpen && (
        <div className="modal-backdrop" onClick={() => setLoginModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="action-row" style={{ marginBottom: "12px" }}>
              <button
                type="button"
                className={authMode === "login" ? "submit-btn" : "clear-btn"}
                onClick={() => {
                  setAuthMode("login");
                  setAuthNotice("");
                }}
              >
                {lang === "en" ? "Login" : "लॉगिन"}
              </button>
              <button
                type="button"
                className={authMode === "signup" ? "submit-btn" : "clear-btn"}
                onClick={() => {
                  setAuthMode("signup");
                  setAuthNotice("");
                }}
              >
                {lang === "en" ? "Sign Up" : "साइन अप"}
              </button>
              {sessionData.user && (
                <button
                  type="button"
                  className={authMode === "account" ? "submit-btn" : "clear-btn"}
                  onClick={() => {
                    setAuthMode("account");
                    setAuthNotice("");
                  }}
                >
                  {lang === "en" ? "Dashboard" : "डैशबोर्ड"}
                </button>
              )}
            </div>

            {authMode === "account" && sessionData.user ? (
              <div>
                <h3>{sessionData.user.name}</h3>
                <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                  {sessionData.user.email} •{" "}
                  {lang === "en" ? "Recent tools:" : "हाल के टूल्स:"}{" "}
                  {(sessionData.recentToolIds || []).length} •{" "}
                  {lang === "en" ? "Partner clicks:" : "पार्टनर क्लिक:"}{" "}
                  {(sessionData.affiliateClicks || []).length}
                </p>
                <p style={{ color: "var(--muted)", fontSize: "0.86rem" }}>
                  {text.accountNoticeBody}
                </p>
                <div className="action-row">
                  <button type="button" className="submit-btn" onClick={() => setLoginModalOpen(false)}>
                    {lang === "en" ? "Continue Using Tools" : "टूल्स जारी रखें"}
                  </button>
                  <button type="button" className="clear-btn" onClick={handleLogout}>
                    {lang === "en" ? "Logout" : "लॉगआउट"}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit}>
                <h3>
                  {authMode === "signup"
                    ? lang === "en"
                      ? "Create Member Session"
                      : "मेंबर सेशन बनाएं"
                    : text.accountNoticeTitle}
                </h3>
                <p style={{ color: "var(--muted)", fontSize: "0.88rem" }}>
                  {text.accountNoticeBody}
                </p>

                {authMode === "signup" && (
                  <div className="form-group">
                    <label>{lang === "en" ? "Name" : "नाम"}</label>
                    <input
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder={lang === "en" ? "Your name" : "आपका नाम"}
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>{lang === "en" ? "Email" : "ईमेल"}</label>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                {authNotice && <p className="form-status">{authNotice}</p>}

                <div className="action-row">
                  <button type="submit" className="submit-btn">
                    {authMode === "signup"
                      ? lang === "en"
                        ? "Save & Continue"
                        : "सेव करें और आगे बढ़ें"
                      : lang === "en"
                      ? "Save Session"
                      : "सेशन सेव करें"}
                  </button>
                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => setLoginModalOpen(false)}
                  >
                    {lang === "en" ? "Free Tools Only" : "सिर्फ मुफ़्त टूल्स"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer
        brand={text.brand}
        rightsText={text.footerRights}
        legal={text.legal}
        onOpenLegal={handleOpenLegal}
        onNavigate={handleNavClick}
      />
    </div>
  );
}