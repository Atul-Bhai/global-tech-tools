import { Search, Sparkles, X } from "lucide-react";
import HeroVisual from "./HeroVisual";

export default function HeroSearch({
  text = {},
  lang = "en",
  badge,
  title,
  subtitle,
  placeholder,
  searchBtnLabel,
  clearBtnLabel,
  query = "",
  totalCount,
  onQueryChange,
  onClear,
  onSearchSubmit,
}) {
  const isHi = lang === "hi";
  const heroBadge =
    badge ??
    text?.heroBadge ??
    (isHi ? "ऑल-इन-वन ऑनलाइन टूल्स प्लेटफॉर्म" : "Worldwide All-in-One Online Utilities");
  const heroTitle =
    title ??
    text?.heroTitle ??
    (isHi
      ? "रोज़मर्रा के काम के लिए तेज़ और आसान ऑनलाइन टूल्स"
      : "Smart, Fast & Free Online Tools for Everyday Work");
  const heroSubtitle =
    subtitle ??
    text?.heroSubtitle ??
    (isHi
      ? "PDF, इमेज, टेक्स्ट, डेवलपर, कैलकुलेटर, QR, SEO और AI टूल्स एक ही जगह पर खोजें।"
      : "Find PDF, Image, Text, Developer, Calculator, QR, SEO, and AI tools in one clean workspace.");
  const searchPlaceholder =
    placeholder ??
    text?.searchPlaceholder ??
    (isHi
      ? "टूल या कैटेगरी खोजें (जैसे PDF, QR कोड, JSON, कैलकुलेटर)..."
      : "Search tools by name or category (e.g. PDF merge, QR code, JSON)...");
  const searchLabel = searchBtnLabel ?? text?.searchBtn ?? (isHi ? "खोजें" : "Search");
  const clearLabel = clearBtnLabel ?? text?.clearBtn ?? (isHi ? "साफ़ करें" : "Clear");

  const handleClearClick = () => {
    if (typeof onClear === "function") {
      onClear();
    }
    if (typeof onQueryChange === "function") {
      onQueryChange("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = String(query || "").trim();
    if (typeof onSearchSubmit === "function") {
      onSearchSubmit(trimmed);
    }
    const target =
      document.getElementById("filtered-tools") ||
      document.getElementById("all-tools") ||
      document.getElementById("categories");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="hero" aria-label="Hero and Tool Search">
      <div className="container">
        <div className="hero-badge">
          <Sparkles size={15} />
          <span>{heroBadge}</span>
          {typeof totalCount === "number" && totalCount > 0 && (
            <span>• {totalCount}+</span>
          )}
        </div>

        <h1>{heroTitle}</h1>
        <p>{heroSubtitle}</p>

        <form className="search-box" onSubmit={handleSubmit} role="search">
          <Search size={19} className="search-icon" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />

          {Boolean(query) && (
            <button
              type="button"
              className="clear-btn"
              onClick={handleClearClick}
            >
              <X size={15} />
              <span>{clearLabel}</span>
            </button>
          )}

          <button type="submit" className="search-btn">
            <span>{searchLabel}</span>
          </button>
        </form>

        <HeroVisual />
      </div>
    </section>
  );
}