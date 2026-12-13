import { ExternalLink, Sparkles } from "lucide-react";
import { AFFILIATE_ITEMS } from "../data/affiliateData";

function localize(val, lang, fallback = "") {
  if (!val) return fallback;
  if (typeof val === "string") return val;
  return val[lang] || val.en || val.hi || fallback;
}

export default function AffiliateShowcase({
  lang = "en",
  items,
  onTrackClick,
}) {
  const isHi = lang === "hi";
  const list =
    Array.isArray(items) && items.length > 0
      ? items
      : Array.isArray(AFFILIATE_ITEMS)
      ? AFFILIATE_ITEMS
      : [];

  if (list.length === 0) return null;

  return (
    <section className="section" aria-label={isHi ? "अनुशंसित संसाधन" : "Recommended Resources"}>
      <div className="container">
        <div className="section-header">
          <h2>{isHi ? "चयनित पार्टनर संसाधन" : "Curated Partner Resources"}</h2>
          <span className="section-meta">
            {isHi ? "स्पॉन्सर्ड / एफिलिएट लिंक" : "Sponsored / Affiliate"}
          </span>
        </div>

        <p className="blog-meta">
          {isHi
            ? "एफिलिएट डिस्क्लोज़र: इन लिंक्स से खरीदारी या साइन-अप करने पर हमें कमीशन मिल सकता है, जिससे आपकी लागत नहीं बढ़ती।"
            : "Affiliate Disclosure: Signing up or purchasing through these links may earn us a commission at no extra cost to you."}
        </p>

        <div className="affiliate-grid">
          {list.map((item, idx) => {
            const itemId = item.id || `partner-${idx}`;
            const title = localize(item.name || item.title, lang, itemId);
            const badge = localize(
              item.badge || item.category,
              lang,
              isHi ? "पार्टनर" : "Partner"
            );
            const desc = localize(item.desc || item.description, lang, "");
            const cta = localize(
              item.cta || item.ctaLabel,
              lang,
              isHi ? "विवरण देखें" : "Explore"
            );
            const href = item.url || item.affiliateUrl || "#";

            return (
              <article key={itemId} className="affiliate-card">
                <div>
                  <div className="tool-top">
                    <span className="tool-tag">
                      <Sparkles size={13} className="inline-icon" /> <span>{badge}</span>
                    </span>
                    {item.couponCode ? (
                      <span className="tool-badge">{item.couponCode}</span>
                    ) : null}
                  </div>
                  <h3>{title}</h3>
                  {desc && <p>{desc}</p>}
                </div>

                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="tool-link"
                  onClick={() => onTrackClick?.(itemId)}
                >
                  <span>{cta}</span>
                  <ExternalLink size={16} />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}