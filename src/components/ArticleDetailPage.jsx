import { ArrowLeft, ArrowRight, BookOpen, Bookmark, Share2, Tag } from "lucide-react";
import { useState } from "react";
import { BLOG_POSTS } from "../data/toolsData";
import BlogVisual from "./BlogVisual";

function getLocalizedText(field, activeLang, fallback = "") {
  if (!field) return fallback;
  if (typeof field === "string") return field;
  return field[activeLang] || field.en || field.hi || fallback;
}

function getParagraphs(post, activeLang) {
  const raw = post?.content?.[activeLang] || post?.content?.en || post?.content;
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string" && raw.trim()) {
    return raw.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  }
  const excerpt = getLocalizedText(post?.excerpt, activeLang, "");
  return excerpt ? [excerpt] : [];
}

export default function ArticleDetailPage({
  article,
  allArticles = BLOG_POSTS,
  lang = "en",
  text = {},
  isSaved = false,
  onToggleSaveArticle,
  onBackHome,
  onBackBlog,
  onSelectArticle,
}) {
  const activeLang = lang === "hi" ? "hi" : "en";
  const isHi = activeLang === "hi";
  const [copied, setCopied] = useState(false);

  if (!article) {
    return (
      <main className="section">
        <div className="container article-reader">
          <button type="button" className="back-btn" onClick={() => onBackBlog?.() || onBackHome?.()}>
            <ArrowLeft size={16} />
            <span>{isHi ? "ब्लॉग पर वापस जाएं" : "Back to Blog"}</span>
          </button>
          <div className="info-card">
            <h2>{isHi ? "लेख नहीं मिला" : "Article Not Found"}</h2>
            <p>{isHi ? "यह लेख उपलब्ध नहीं है या हटा दिया गया है।" : "This article could not be found."}</p>
          </div>
        </div>
      </main>
    );
  }

  const title = getLocalizedText(article.title, activeLang, article.id);
  const excerpt = getLocalizedText(article.excerpt, activeLang, "");
  const category = getLocalizedText(article.category, activeLang, "");
  const readTime = getLocalizedText(article.readTime, activeLang, "");
  const paragraphs = getParagraphs(article, activeLang);
  const tags = Array.isArray(article.tags) ? article.tags : [];

  const relatedArticles = (Array.isArray(allArticles) ? allArticles : BLOG_POSTS)
    .filter((item) => item && item.id !== article.id)
    .slice(0, 3);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: excerpt, url });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore share cancellation/errors
    }
  };

  return (
    <main className="section">
      <div className="container article-reader">
        <div className="action-row" style={{ marginBottom: "18px" }}>
          <button type="button" className="back-btn" style={{ marginBottom: 0 }} onClick={() => onBackBlog?.()}>
            <ArrowLeft size={16} />
            <span>{text?.backToBlog || (isHi ? "ब्लॉग पर वापस जाएं" : "Back to Blog")}</span>
          </button>
          <button type="button" className="clear-btn" onClick={() => onBackHome?.()}>
            <span>{isHi ? "होम" : "Home"}</span>
          </button>
        </div>

        <article className="info-card">
          <BlogVisual
            category={article.category?.en || category || "Guide"}
            label={category || (isHi ? "गाइड" : "Guide")}
            index={0}
          />

          <div className="tool-top">
            <span className="blog-meta" style={{ marginBottom: 0 }}>
              <BookOpen size={14} className="inline-icon" />{" "}
              <span>
                {article.author ? `${article.author} • ` : ""}
                {article.date || ""}
                {readTime ? ` • ${readTime}` : ""}
              </span>
            </span>
            {category && <span className="tool-tag">{category}</span>}
          </div>

          <h1 className="article-title">{title}</h1>
          {excerpt && <p className="section-meta" style={{ marginBottom: "18px" }}>{excerpt}</p>}

          <div className="article-body">
            {paragraphs.map((para, idx) => (
              <p key={`${article.id}-p-${idx}`}>{para}</p>
            ))}
          </div>

          {tags.length > 0 && (
            <div className="action-row" style={{ marginTop: "18px" }}>
              {tags.map((tag) => (
                <span key={tag} className="pill-badge">
                  <Tag size={12} className="inline-icon" /> {tag}
                </span>
              ))}
            </div>
          )}

          <div className="action-row" style={{ marginTop: "22px" }}>
            <button type="button" className="clear-btn" onClick={handleShare}>
              <Share2 size={15} />
              <span>
                {copied
                  ? isHi
                    ? "लिंक कॉपी हुआ"
                    : "Link Copied"
                  : isHi
                  ? "शेयर करें"
                  : "Share"}
              </span>
            </button>

            {typeof onToggleSaveArticle === "function" && article.id && (
              <button
                type="button"
                className={isSaved ? "submit-btn" : "clear-btn"}
                onClick={() => onToggleSaveArticle(article.id)}
              >
                <Bookmark size={15} />
                <span>
                  {isSaved
                    ? isHi
                      ? "सेव्ड"
                      : "Saved"
                    : isHi
                    ? "लेख सेव करें"
                    : "Save Article"}
                </span>
              </button>
            )}
          </div>
        </article>

        {relatedArticles.length > 0 && (
          <section className="section" aria-label={isHi ? "संबंधित लेख" : "Related Articles"}>
            <div className="section-header">
              <h2>{isHi ? "संबंधित लेख" : "Related Articles"}</h2>
            </div>
            <div className="grid-blog">
              {relatedArticles.map((item) => (
                <article key={item.id} className="blog-card">
                  <div>
                    <div className="blog-meta">{item.date || ""}</div>
                    <h3>{getLocalizedText(item.title, activeLang, item.id)}</h3>
                    <p>{getLocalizedText(item.excerpt, activeLang, "")}</p>
                  </div>
                  <a
                    href={`/blog/${item.id}`}
                    className="tool-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectArticle?.(item);
                    }}
                  >
                    <span>{text?.readMore || (isHi ? "लेख पढ़ें" : "Read Article")}</span>
                    <ArrowRight size={16} />
                  </a>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}