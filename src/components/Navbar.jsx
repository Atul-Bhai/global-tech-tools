import { useState } from "react";
import { Globe, User } from "lucide-react";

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
  activeNav = "home",
  user = null,
  onToggleLang,
  onNavigate,
  onOpenLogin,
}) {
  const [logoIdx, setLogoIdx] = useState(0);
  const isHi = lang === "hi";

  const items = [
    { id: "home", label: nav.home || (isHi ? "होम" : "Home"), href: "#top" },
    { id: "all-tools", label: nav.allTools || (isHi ? "सभी टूल्स" : "All Tools"), href: "#all-tools" },
    { id: "categories", label: nav.categories || (isHi ? "कैटेगरी" : "Categories"), href: "#categories" },
    { id: "popular", label: nav.popular || (isHi ? "लोकप्रिय" : "Popular"), href: "#popular" },
    { id: "trending", label: nav.trending || (isHi ? "ट्रेंडिंग" : "Trending"), href: "#trending" },
    { id: "blog", label: nav.blog || (isHi ? "ब्लॉग" : "Blog"), href: "#blog" },
    { id: "about", label: nav.about || (isHi ? "हमारे बारे में" : "About"), href: "#about" },
    { id: "contact", label: nav.contact || (isHi ? "संपर्क करें" : "Contact"), href: "#contact" },
  ];

  const currentLogo = LOGO_CANDIDATES[logoIdx] || null;
  const accountLabel = user?.name
    ? user.name
    : nav.login || (isHi ? "लॉगिन" : "Login");

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <a
          href="#top"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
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
          <span>{brand}</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {items.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={`nav-link ${activeNav === item.id ? "active" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            className={`nav-link ${activeNav === "login" ? "active" : ""}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              background: activeNav === "login" ? undefined : "transparent",
              border: "none",
              cursor: "pointer",
            }}
            onClick={() => onOpenLogin?.()}
          >
            {user && <User size={14} />}
            <span>{accountLabel}</span>
          </button>
        </nav>

        <div className="nav-actions">
          <button type="button" className="lang-btn" onClick={() => onToggleLang?.()}>
            <Globe size={15} />
            <span>{lang === "en" ? "हिंदी" : "English"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}