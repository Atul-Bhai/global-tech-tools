import { useState } from "react";
import { Globe, Menu, Moon, Shield, Sun, User, X } from "lucide-react";

const LOGO_CANDIDATES = ["/logo.jpeg", "/logo.jpg", "/logo.png"];

function BrandMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="12" cy="12" rx="4.5" ry="10" stroke="currentColor" strokeWidth="1.5" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="18.5" cy="5.5" r="2.5" fill="#facc15" />
    </svg>
  );
}

export default function Navbar({
  brand = "Global Tech Tools",
  nav = {},
  lang = "en",
  theme = "light",
  activeNav = "home",
  user = null,
  hideUserControls = false,
  onToggleLang,
  onToggleTheme,
  onNavigate,
  onOpenLogin,
  onOpenSignup,
  onOpenAdmin,
  onLogout,
}) {
  const [logoIdx, setLogoIdx] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isHi = lang === "hi";
  const isDark = theme === "dark";

  const items = [
    { id: "home", label: nav.home || (isHi ? "होम" : "Home"), href: "/" },
    { id: "all-tools", label: nav.allTools || (isHi ? "टूल्स" : "Tools"), href: "/all-tools" },
    { id: "categories", label: nav.categories || (isHi ? "कैटेगरी" : "Categories"), href: "/categories" },
    { id: "popular", label: nav.popular || (isHi ? "लोकप्रिय" : "Popular"), href: "/popular" },
    { id: "trending", label: nav.trending || (isHi ? "ट्रेंडिंग" : "Trending"), href: "/trending" },
    { id: "blog", label: nav.blog || (isHi ? "ब्लॉग" : "Blog"), href: "/blog" },
    { id: "about", label: nav.about || (isHi ? "अबाउट" : "About"), href: "/about" },
    { id: "contact", label: nav.contact || (isHi ? "संपर्क" : "Contact"), href: "/contact" },
  ];

  const currentLogo = LOGO_CANDIDATES[logoIdx] || null;
  const accountLabel = user?.name ? user.name : nav.login || (isHi ? "लॉगिन" : "Login");
  const role = String(user?.role || "").trim().toLowerCase();
  const isAdminUser = role === "admin" || role === "super_admin";

  const handleItemClick = (e, id) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate?.(id);
  };

  const handleAdminClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setMobileOpen(false);
    if (typeof onOpenAdmin === "function") {
      onOpenAdmin();
      return;
    }
    window.history.pushState({}, "", "/admin");
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return (
    <header className="navbar" data-theme={theme}>
      <div className="container nav-inner nav-single-row">
        <a
          href="/"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigate?.("home");
          }}
        >
          <span className="brand-logo-box">
            {currentLogo ? (
              <img
                src={currentLogo}
                alt={brand}
                className="brand-logo-img"
                onError={() => setLogoIdx((prev) => prev + 1)}
              />
            ) : (
              <BrandMark />
            )}
          </span>
          <span className="brand-text">{brand}</span>
        </a>

        {!hideUserControls && (
          <nav className="nav-links" aria-label="Primary">
            {items.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={`nav-link ${activeNav === item.id ? "active" : ""}`}
                onClick={(e) => handleItemClick(e, item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}

        <div className="nav-actions">
          {!hideUserControls && (
            <div className="nav-auth-combo">
              <button
                type="button"
                className={`nav-combo-btn ${activeNav === "page-login" ? "active" : ""}`}
                onClick={() => {
                  setMobileOpen(false);
                  onOpenLogin?.();
                }}
              >
                {user && <User size={14} />}
                <span>{accountLabel}</span>
              </button>

              <span className="nav-combo-divider" />

              {user ? (
                <button
                  type="button"
                  className="nav-combo-btn danger"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout?.();
                  }}
                >
                  {isHi ? "लॉगआउट" : "Logout"}
                </button>
              ) : (
                <button
                  type="button"
                  className={`nav-combo-btn primary ${activeNav === "page-signup" ? "active" : ""}`}
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSignup?.();
                  }}
                >
                  {nav.signup || (isHi ? "साइन अप" : "Sign Up")}
                </button>
              )}

              {isAdminUser && (
                <>
                  <span className="nav-combo-divider" />
                  <button
                    type="button"
                    className={`nav-combo-btn ${activeNav === "page-admin" ? "active" : ""}`}
                    onClick={handleAdminClick}
                  >
                    <Shield size={14} />
                    <span>{isHi ? "एडमिन" : "Admin"}</span>
                  </button>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            className="theme-btn"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? (isHi ? "लाइट मोड" : "Light Mode") : (isHi ? "डार्क मोड" : "Dark Mode")}
            onClick={() => onToggleTheme?.()}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button type="button" className="lang-btn" onClick={() => onToggleLang?.()}>
            <Globe size={15} />
            <span>{lang === "en" ? "HI" : "EN"}</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && !hideUserControls && (
        <div className="mobile-nav-drawer">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={`nav-link ${activeNav === item.id ? "active" : ""}`}
              onClick={(e) => handleItemClick(e, item.id)}
            >
              {item.label}
            </a>
          ))}

          <div className="nav-auth-combo" style={{ marginTop: "6px" }}>
            <button
              type="button"
              className="nav-combo-btn"
              onClick={() => {
                setMobileOpen(false);
                onOpenLogin?.();
              }}
            >
              {user && <User size={14} />}
              <span>{accountLabel}</span>
            </button>

            <span className="nav-combo-divider" />

            {user ? (
              <button
                type="button"
                className="nav-combo-btn danger"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout?.();
                }}
              >
                {isHi ? "लॉगआउट" : "Logout"}
              </button>
            ) : (
              <button
                type="button"
                className="nav-combo-btn primary"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSignup?.();
                }}
              >
                {nav.signup || (isHi ? "साइन अप" : "Sign Up")}
              </button>
            )}

            {isAdminUser && (
              <>
                <span className="nav-combo-divider" />
                <button
                  type="button"
                  className="nav-combo-btn"
                  onClick={handleAdminClick}
                >
                  <Shield size={14} />
                  <span>{isHi ? "एडमिन" : "Admin"}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}