import { ArrowLeft, ArrowRight, FileText, Shield } from "lucide-react";
import { LEGAL_PAGES } from "../data/legalData";

function getLocalizedText(field, activeLang, fallback = "") {
  if (!field) return fallback;
  if (typeof field === "string") return field;
  return field[activeLang] || field.en || field.hi || fallback;
}

function getSections(page, activeLang) {
  const raw = page?.sections?.[activeLang] || page?.sections?.en || page?.sections;
  if (Array.isArray(raw)) return raw;
  return [];
}

export default function LegalPage({
  page,
  allPages = LEGAL_PAGES,
  lang = "en",
  theme = "light",
  text = {},
  onBackHome,
  onSelectLegal,
}) {
  const activeLang = lang === "hi" ? "hi" : "en";
  const isHi = activeLang === "hi";
  const currentPage =
    page || (Array.isArray(allPages) ? allPages.find((p) => p.id === "not-found") : null);

  const title = getLocalizedText(
    currentPage?.title,
    activeLang,
    isHi ? "जानकारी पेज" : "Information Page"
  );
  const summary = getLocalizedText(currentPage?.summary, activeLang, "");
  const updatedAt = currentPage?.updatedAt || currentPage?.lastUpdated || "";
  const sections = getSections(currentPage, activeLang);

  const quickLinks = (Array.isArray(allPages) ? allPages : LEGAL_PAGES).filter(
    (item) => item && item.id && item.id !== currentPage?.id && item.id !== "not-found"
  );

  return (
    <main className="section" data-theme={theme}>
      <div className="container article-reader">
        <button
          type="button"
          className="back-btn"
          onClick={() => onBackHome?.()}
        >
          <ArrowLeft size={16} />
          <span>{text?.backHome || (isHi ? "होम पर वापस जाएं" : "Back to Home")}</span>
        </button>

        <article className="info-card">
          <div className="tool-top">
            <span className="tool-tag">
              <Shield size={14} className="inline-icon" />{" "}
              <span>{isHi ? "नीति व जानकारी" : "Policy & Info"}</span>
            </span>
            {updatedAt && (
              <span className="blog-meta" style={{ marginBottom: 0 }}>
                {isHi ? "अपडेट: " : "Updated: "}
                {updatedAt}
              </span>
            )}
          </div>

          <h1 className="article-title">{title}</h1>
          {summary && (
            <p className="section-meta" style={{ marginBottom: "18px" }}>
              {summary}
            </p>
          )}

          <div className="article-body">
            {sections.length > 0 ? (
              sections.map((sec, idx) => {
                const heading = getLocalizedText(sec.heading || sec.title, activeLang, "");
                const bodyText = getLocalizedText(sec.body || sec.content, activeLang, "");
                const bullets = Array.isArray(sec.bullets)
                  ? sec.bullets.map((b) => getLocalizedText(b, activeLang, "")).filter(Boolean)
                  : [];

                return (
                  <section
                    key={`${currentPage?.id || "legal"}-sec-${idx}`}
                    style={{ marginBottom: "20px" }}
                  >
                    {heading && <h3>{heading}</h3>}
                    {bodyText && <p>{bodyText}</p>}
                    {bullets.length > 0 && (
                      <ul className="detail-list">
                        {bullets.map((bullet, bIdx) => (
                          <li key={`bullet-${idx}-${bIdx}`}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                );
              })
            ) : (
              <p>
                {isHi
                  ? "इस पेज की विस्तृत जानकारी शीघ्र उपलब्ध कराई जाएगी।"
                  : "Detailed information for this page will be available shortly."}
              </p>
            )}
          </div>
        </article>

        {quickLinks.length > 0 && (
          <section
            className="section"
            aria-label={isHi ? "अन्य उपयोगी पेज" : "Related Pages"}
          >
            <div className="section-header">
              <h2>{isHi ? "अन्य नीति व सहायता पेज" : "Other Policy & Support Pages"}</h2>
            </div>

            <div className="grid-categories">
              {quickLinks.map((item) => (
                <a
                  key={item.id}
                  href={`/legal/${item.id}`}
                  className="category-card"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectLegal?.(item.id);
                  }}
                >
                  <span className="category-icon">
                    <FileText size={19} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <h3>{getLocalizedText(item.title, activeLang, item.id)}</h3>
                    <p>{getLocalizedText(item.summary, activeLang, "")}</p>
                  </div>
                  <ArrowRight size={16} className="inline-icon" />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}