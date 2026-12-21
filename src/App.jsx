import { useEffect, useMemo, useState } from "react";
import { BLOG_POSTS, CATEGORIES, TOOLS, UI_TEXT } from "./data/toolsData";
import { LEGAL_PAGES } from "./data/legalData";
import { applyPageSeo } from "./utils/seo";
import Navbar from "./components/Navbar";
import HeroSearch from "./components/HeroSearch";
import OverviewChartCard from "./components/OverviewChartCard";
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
import AuthPage from "./pages/AuthPage";
import AdminLoginPage from "./pages/AdminLoginPage";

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

function getSpecialPageFromPath(pathname) {
  const clean = (pathname.replace(/\/+$/, "") || "/").toLowerCase();
  if (clean === "/login") return "login";
  if (clean === "/signup") return "signup";
  if (clean === "/admin" || clean === "/admin/login") return "admin";
  return null;
}

function getNavViewFromPath(pathname) {
  const clean = (pathname.replace(/\/+$/, "") || "/").toLowerCase().replace(/^\//, "");
  if (!clean) return "home";
  return VALID_NAV_VIEWS.has(clean) ? clean : null;
}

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
    const savedUserRaw = window.localStorage.getItem("gtt_user");
    const parsed = raw
      ? JSON.parse(raw)
      : { user: null, recentToolIds: [], affiliateClicks: [] };
    if (savedUserRaw && !parsed.user) {
      parsed.user = JSON.parse(savedUserRaw);
    }
    return {
      user: parsed.user || null,
      recentToolIds: Array.isArray(parsed.recentToolIds) ? parsed.recentToolIds : [],
      affiliateClicks: Array.isArray(parsed.affiliateClicks) ? parsed.affiliateClicks : [],
    };
  } catch {
    return { user: null, recentToolIds: [], affiliateClicks: [] };
  }
}

function loadSavedLang() {
  try {
    const saved = window.localStorage.getItem("gtt_lang");
    return saved === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

function loadSavedTheme() {
  try {
    const saved = window.localStorage.getItem("gtt_theme");
    if (saved === "dark" || saved === "light") return saved;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  } catch {
    return "light";
  }
}

export default function App() {
  const initialSession = useMemo(() => loadSavedSession(), []);

  const [lang, setLang] = useState(loadSavedLang);
  const [theme, setTheme] = useState(loadSavedTheme);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeNav, setActiveNav] = useState(() =>
    getNavViewFromPath(window.location.pathname) || "home"
  );

  const [specialPage, setSpecialPage] = useState(() =>
    getSpecialPageFromPath(window.location.pathname)
  );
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
      window.localStorage.setItem("gtt_lang", lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem("gtt_theme", theme);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem("gtt_session_v1", JSON.stringify(sessionData));
    } catch {
      // Ignore storage errors
    }
  }, [sessionData]);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setSpecialPage(getSpecialPageFromPath(path));
      setSelectedToolId(getToolIdFromPath(path));
      setSelectedArticleId(getArticleIdFromPath(path));
      setLegalPageId(getLegalIdFromPath(path));
      const navView = getNavViewFromPath(path);
      if (navView) setActiveNav(navView);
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
      if (specialPage) {
        const pageTitle =
          specialPage === "signup"
            ? "Sign Up"
            : specialPage === "admin"
            ? "Admin Dashboard"
            : "Login";
        applyPageSeo({
          title: `${pageTitle} — ${text.brand}`,
          description: text.heroSubtitle,
          canonicalPath: `/${specialPage}`,
        });
        return;
      }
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
      // Ignore SEO helper errors
    }
  }, [specialPage, selectedTool, selectedArticle, selectedLegalPage, lang, text]);

  const openSpecialPage = (pageKey) => {
    const pathMap = {
      login: "/login",
      signup: "/signup",
      admin: "/admin",
    };
    const targetPath = pathMap[pageKey] || "/login";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setSpecialPage(pageKey);
    setSelectedToolId(null);
    setSelectedArticleId(null);
    setLegalPageId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToRootView = (targetViewId = "home", scrollTop = true) => {
    const safeView = VALID_NAV_VIEWS.has(targetViewId) ? targetViewId : "home";
    const targetPath = safeView === "home" ? "/" : `/${safeView}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setSpecialPage(null);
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
    setSpecialPage(null);
    setSelectedToolId(tool.id);
    setSelectedArticleId(null);
    setLegalPageId(null);
    setSessionData((prev) => {
      const nextRecent = [tool.id, ...(prev.recentToolIds || []).filter((id) => id !== tool.id)].slice(
        0,
        15
      );
      return { ...prev, recentToolIds: nextRecent };
    });
  };

  const handleSelectArticle = (article) => {
    if (!article?.id) return;
    window.history.pushState({}, "", `/blog/${article.id}`);
    setSpecialPage(null);
    setSelectedArticleId(article.id);
    setSelectedToolId(null);
    setLegalPageId(null);
  };

  const handleOpenLegal = (key) => {
    const resolvedId = LEGAL_ALIAS_MAP[key] || key;
    window.history.pushState({}, "", `/legal/${resolvedId}`);
    setSpecialPage(null);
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

  const handleAuthSuccess = (backendUser) => {
    setSessionData((prev) => ({
      ...prev,
      user: backendUser,
    }));
  };

  const handleLogout = () => {
    window.localStorage.removeItem("gtt_token");
    window.localStorage.removeItem("gtt_user");
    setSessionData((prev) => ({ ...prev, user: null }));
    navigateToRootView("home", true);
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
          countLabel={`${TOOLS.length} ${lang === "en" ? "total" : "kul"}`}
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
              countLabel={`${filteredTools.length} ${lang === "en" ? "tools" : "tools"}`}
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
          countLabel={`${popularTools.length} ${lang === "en" ? "tools" : "tools"}`}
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
          countLabel={`${trendingTools.length} ${lang === "en" ? "tools" : "tools"}`}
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
            countLabel={`${filteredTools.length} ${lang === "en" ? "tools" : "tools"}`}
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
              countLabel={`${popularTools.length} ${lang === "en" ? "tools" : "tools"}`}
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
              countLabel={`${trendingTools.length} ${lang === "en" ? "tools" : "tools"}`}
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
              countLabel={`${recentTools.length} ${lang === "en" ? "featured" : "featured"}`}
              tools={recentTools}
              categories={CATEGORIES}
              lang={lang}
              openToolLabel={text.openTool}
              emptyText={text.noResults}
              onSelectTool={handleSelectTool}
            />
          </>
        )}

        <OverviewChartCard
          totalTools={TOOLS.length}
          categoriesCount={CATEGORIES.length}
          lang={lang}
        />

        <AffiliateBanner lang={lang} onTrackClick={handleAffiliateTrack} />
      </>
    );
  };

  const navHighlightKey = specialPage ? `page-${specialPage}` : activeNav;

  return (
    <div id="top" className="app-shell" data-theme={theme}>
      <Navbar
        brand={text.brand}
        nav={text.nav}
        lang={lang}
        theme={theme}
        activeNav={navHighlightKey}
        user={sessionData.user}
        hideUserControls={specialPage === "admin"}
        onToggleLang={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        onNavigate={handleNavClick}
        onOpenLogin={() => openSpecialPage("login")}
        onOpenSignup={() => openSpecialPage("signup")}
        onOpenAdmin={() => openSpecialPage("admin")}
        onLogout={handleLogout}
      />

      {specialPage === "admin" ? (
        <main>
          <AdminLoginPage
            lang={lang}
            theme={theme}
            user={sessionData.user}
            recentToolIds={sessionData.recentToolIds}
            affiliateClicksLog={sessionData.affiliateClicks}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onBackHome={() => navigateToRootView("home", true)}
            onGoUserAuth={() => openSpecialPage("login")}
          />
        </main>
      ) : specialPage === "login" || specialPage === "signup" ? (
        <main>
          <AuthPage
            lang={lang}
            theme={theme}
            initialMode={specialPage}
            onAuthSuccess={handleAuthSuccess}
            onGoAdminLogin={() => openSpecialPage("admin")}
            onBackHome={() => navigateToRootView("home", true)}
          />
        </main>
      ) : selectedTool ? (
        <ToolDetailPage
          tool={selectedTool}
          allTools={TOOLS}
          categories={CATEGORIES}
          lang={lang}
          theme={theme}
          text={text}
          onBackHome={() => navigateToRootView("home", true)}
          onSelectTool={handleSelectTool}
        />
      ) : selectedArticle ? (
        <ArticleDetailPage
          article={selectedArticle}
          allArticles={BLOG_POSTS}
          lang={lang}
          theme={theme}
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
          theme={theme}
          text={text}
          onBackHome={() => navigateToRootView("home", true)}
          onSelectLegal={handleOpenLegal}
        />
      ) : (
        <main>{renderDedicatedRootView()}</main>
      )}

      <Footer
        brand={text.brand}
        rightsText={text.footerRights}
        legal={text.legal}
        lang={lang}
        theme={theme}
        onOpenLegal={handleOpenLegal}
        onNavigate={handleNavClick}
      />
    </div>
  );
}