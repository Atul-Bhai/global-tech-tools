import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import AffiliateBanner from "./AffiliateBanner";

export default function LegalPage({
  page,
  allPages = [],
  lang = "en",
  text = {},
  onTrackAffiliate,
  onBackHome,
  onSelectLegal,
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page?.id]);

  if (!page) return null;

  const activeLang = lang === "hi" ? "hi" : "en";
  const pageTitle = page.title?.[activeLang] || page.title?.en || page.id || "";
  const pageSummary = page.summary?.[activeLang] || page.summary?.en || "";
  const backLabel = text?.backToHome || (activeLang === "en" ? "Back to Home" : "होम पर लौटें");
  const safePages = Array.isArray(allPages) ? allPages : [];

  return (
    <main className="section">
      <div className="container">
        <button type="button" className="back-btn" onClick={() => onBackHome?.()}>
          <ArrowLeft size={16} />
          <span>{backLabel}</span>
        </button>

        <article className="info-card article-reader" style={{ marginTop: "18px" }}>
          {page.lastUpdated && (
            <div className="blog-meta">
              {activeLang === "en" ? "Last Updated:" : "अंतिम अपडेट:"} {page.lastUpdated}
            </div>
          )}
          <h1 className="article-title">{pageTitle}</h1>
          <p>{pageSummary}</p>

          {(page.sections || []).map((sec, idx) => (
            <div key={idx} className="faq-item">
              <h3>{sec.heading?.[activeLang] || sec.heading?.en || ""}</h3>
              <p>{sec.body?.[activeLang] || sec.body?.en || ""}</p>
            </div>
          ))}
        </article>

        {page.id === "affiliate-disclosure" && (
          <div style={{ marginTop: "20px", maxWidth: "860px" }}>
            <AffiliateBanner lang={activeLang} onTrackClick={onTrackAffiliate} />
          </div>
        )}

        <div className="info-card" style={{ marginTop: "24px", maxWidth: "860px" }}>
          <h3>{activeLang === "en" ? "Legal & Information Pages" : "कानूनी व सूचना पेज"}</h3>
          <div className="action-row" style={{ marginTop: "12px" }}>
            {safePages
              .filter((p) => p.id !== "not-found")
              .map((item) => {
                const isCurrent = item.id === page.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={isCurrent ? "submit-btn" : "clear-btn"}
                    onClick={() => onSelectLegal?.(item.id)}
                  >
                    {item.title?.[activeLang] || item.title?.en || item.id}
                  </button>
                );
              })}
          </div>
        </div>
      </div>
    </main>
  );
}