import { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import AffiliateBanner from "./AffiliateBanner";

function getLocalizedValue(field, activeLang, fallback = "") {
  if (!field) return fallback;
  if (typeof field === "string") return field;
  return field[activeLang] || field.en || field.hi || fallback;
}

export default function ArticleDetailPage({
  article,
  allArticles = [],
  lang = "en",
  text = {},
  isSaved = false,
  onToggleSaveArticle,
  onTrackAffiliate,
  onBackHome,
  onBackBlog,
  onSelectArticle,
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [article?.id]);

  if (!article) return null;

  const activeLang = lang === "hi" ? "hi" : "en";
  const safeArticles = Array.isArray(allArticles) ? allArticles : [];

  const paragraphs =
    article.content?.[activeLang] ||
    article.content?.en ||
    article.content?.hi || [getLocalizedValue(article.excerpt, activeLang, "")];

  const otherArticles = safeArticles.filter((item) => item && item.id !== article.id);

  const backBlogLabel =
    text?.backToBlog || (activeLang === "en" ? "Back to Blog" : "ब्लॉग पर लौटें");
  const backHomeLabel =
    text?.backToHome || (activeLang === "en" ? "Back to Home" : "होम पर लौटें");
  const blogHeading =
    text?.blogTitle || (activeLang === "en" ? "Latest from the Blog" : "ब्लॉग से ताज़ा लेख");
  const readMoreLabel =
    text?.readMore || (activeLang === "en" ? "Read Article" : "लेख पढ़ें");

  const articleTitle = getLocalizedValue(article.title, activeLang, article.id || "");
  const articleReadTime = getLocalizedValue(article.readTime, activeLang, "");
  const articleCategory = getLocalizedValue(article.category, activeLang, "");

  return (
    <main className="section">
      <div className="container">
        <div className="action-row" style={{ marginBottom: "20px" }}>
          <button type="button" className="back-btn" style={{ marginBottom: 0 }} onClick={() => onBackBlog?.()}>
            <ArrowLeft size={16} />
            <span>{backBlogLabel}</span>
          </button>

          <button type="button" className="lang-btn" onClick={() => onBackHome?.()}>
            <span>{backHomeLabel}</span>
          </button>

          {typeof onToggleSaveArticle === "function" && article.id && (
            <button
              type="button"
              className={isSaved ? "submit-btn" : "clear-btn"}
              onClick={() => onToggleSaveArticle(article.id)}
              aria-pressed={isSaved}
            >
              <span>
                {isSaved
                  ? activeLang === "hi"
                    ? "लेख सेव है"
                    : "Saved Article"
                  : activeLang === "hi"
                  ? "लेख सेव करें"
                  : "Save Article"}
              </span>
            </button>
          )}
        </div>

        <article className="info-card article-reader">
          <div className="blog-meta">
            {article.date || ""}
            {articleReadTime ? ` • ${articleReadTime}` : ""}
            {articleCategory ? ` • ${articleCategory}` : ""}
          </div>
          <h1 className="article-title">{articleTitle}</h1>

          <div className="article-body">
            {(Array.isArray(paragraphs) ? paragraphs : [String(paragraphs || "")]).map(
              (para, idx) => (
                <p key={idx}>{para}</p>
              )
            )}
          </div>
        </article>

        <div style={{ marginTop: "24px", maxWidth: "860px" }}>
          <AffiliateBanner lang={activeLang} onTrackClick={onTrackAffiliate} />
        </div>

        {otherArticles.length > 0 && (
          <div style={{ marginTop: "32px" }}>
            <div className="section-header">
              <h2>{blogHeading}</h2>
            </div>
            <div className="grid-blog">
              {otherArticles.map((item) => (
                <article key={item.id} className="blog-card">
                  <div>
                    <div className="blog-meta">
                      {item.date || ""}
                      {getLocalizedValue(item.readTime, activeLang, "")
                        ? ` • ${getLocalizedValue(item.readTime, activeLang, "")}`
                        : ""}
                    </div>
                    <h3>{getLocalizedValue(item.title, activeLang, item.id || "")}</h3>
                    <p>{getLocalizedValue(item.excerpt, activeLang, "")}</p>
                  </div>
                  <a
                    href={`/blog/${item.id}`}
                    className="tool-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectArticle?.(item);
                    }}
                  >
                    <span>{readMoreLabel}</span>
                    <ArrowRight size={16} />
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}