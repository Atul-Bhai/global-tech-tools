import { ExternalLink } from "lucide-react";
import {
  buildAffiliateTrackingPayload,
  getActiveAffiliatesForContext,
  getLocalizedAffiliateField,
  hasValidAffiliateUrl,
} from "../data/affiliateData";

export default function AffiliateBanner({
  toolId,
  category,
  lang = "en",
  onTrackClick,
}) {
  const activeLang = lang === "hi" ? "hi" : "en";
  const items = getActiveAffiliatesForContext({ toolId, category });

  if (!Array.isArray(items) || items.length === 0) return null;

  const handlePartnerClick = (item) => {
    if (typeof onTrackClick === "function") {
      const payload = buildAffiliateTrackingPayload(item, {
        toolId,
        category,
        lang: activeLang,
      });
      onTrackClick(payload?.partnerId || item.id, payload);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <aside className="info-card">
          <span className="tool-tag" style={{ display: "inline-block", marginBottom: "8px" }}>
            {activeLang === "en" ? "Partner Recommendations" : "पार्टनर सुझाव"}
          </span>

          <div style={{ display: "grid", gap: "14px" }}>
            {items.map((item) => {
              const cleanUrl = String(item.url || "").trim();
              const validUrl = hasValidAffiliateUrl(cleanUrl);
              const ctaText = getLocalizedAffiliateField(item.cta, activeLang, "Open");
              const titleText = getLocalizedAffiliateField(item.title, activeLang, item.id);
              const descText = getLocalizedAffiliateField(item.desc, activeLang, "");
              const disclosureText = getLocalizedAffiliateField(
                item.disclosureNote,
                activeLang,
                ""
              );

              return (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <div>
                    <h4 style={{ margin: "0 0 4px" }}>{titleText}</h4>
                    <p style={{ margin: "0 0 4px", color: "var(--muted)", fontSize: "0.9rem" }}>
                      {descText}
                    </p>
                    {disclosureText && (
                      <small style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
                        {disclosureText}
                      </small>
                    )}
                  </div>

                  {validUrl ? (
                    <a
                      href={cleanUrl}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="submit-btn inline-link"
                      onClick={() => handlePartnerClick(item)}
                    >
                      <span>{ctaText}</span>
                      <ExternalLink size={14} />
                    </a>
                  ) : (
                    <span className="tool-badge">
                      {activeLang === "en" ? "Link Ready to Add" : "लिंक जोड़ना बाकी"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}