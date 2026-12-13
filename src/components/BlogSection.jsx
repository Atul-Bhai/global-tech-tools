import { ArrowRight, BookOpen } from "lucide-react";
import { BLOG_POSTS } from "../data/toolsData";
import BlogVisual from "./BlogVisual";
import StatusState from "./StatusState";

function getLocalizedText(field, activeLang, fallback = "") {
  if (!field) return fallback;
  if (typeof field === "string") return field;
  return field[activeLang] || field.en || field.hi || fallback;
}

export default function BlogSection({
  id = "blog",
  title,
  subtitle,
  readMoreLabel,
  emptyText,
  lang = "en",
  text = {},
  posts,
  savedArticleIds = [],
  onSelectArticle,
  onToggleSaveArticle,
}) {
  const activeLang = lang === "hi" ? "hi" : "en";
  const isHi = activeLang === "hi";
  const heading =
    title ??
    text?.blogTitle ??
    (activeLang === "en" ? "Latest from the Blog" : "ब्लॉग से ताज़ा लेख");
  const subheading =
    subtitle ??
    text?.blogSubtitle ??
    (activeLang === "en" ? "Guides & Tips" : "गाइड व टिप्स");
  const readMore =
    readMoreLabel ??
    text?.readMore ??
    (activeLang === "en" ? "Read Article" : "लेख पढ़ें");
  const noPostsMessage =
    emptyText ??
    (activeLang === "en"
      ? "No blog articles available right now."
      : "अभी कोई ब्लॉग लेख उपलब्ध नहीं है।");

  const articleList =
    Array.isArray(posts) && posts.length > 0
      ? posts
      : Array.isArray(posts) && posts.length === 0
      ? []
      : BLOG_POSTS;

  const savedSet = new Set(Array.isArray(savedArticleIds) ? savedArticleIds : []);

  return (
    <section id={id} className="section" aria-label={heading}>
      <div className="container">
        <div className="section-header">
          <h2>{heading}</h2>
          {subheading && <span className="section-meta">{subheading}</span>}
        </div>

        {articleList.length === 0 ? (
          <StatusState
            variant="empty"
            title={isHi ? "कोई लेख नहीं मिला" : "No Articles Found"}
            description={noPostsMessage}
          />
        ) : (
          <div className="grid-blog">
            {articleList.map((post, index) => {
              const postId = post.id || `article-${index}`;
              const postTitle = getLocalizedText(post.title, activeLang, postId);
              const postExcerpt = getLocalizedText(post.excerpt, activeLang, "");
              const postReadTime = getLocalizedText(post.readTime, activeLang, "");
              const postCategory = getLocalizedText(post.category, activeLang, "");
              const isSaved = savedSet.has(post.id);

              return (
                <article key={postId} className="blog-card">
                  <div>
                    <BlogVisual
                      category={post.category?.en || postCategory || "Guide"}
                      label={postCategory || (isHi ? "गाइड" : "Guide")}
                      index={index}
                    />

                    <div className="tool-top">
                      <span className="blog-meta" style={{ marginBottom: 0 }}>
                        <BookOpen size={14} className="inline-icon" />{" "}
                        <span>
                          {post.date || ""}
                          {postReadTime ? ` • ${postReadTime}` : ""}
                        </span>
                      </span>
                      {postCategory && <span className="tool-tag">{postCategory}</span>}
                    </div>

                    <h3>{postTitle}</h3>
                    <p>{postExcerpt}</p>
                  </div>

                  <div className="action-row">
                    <a
                      href={`/blog/${post.id}`}
                      className="tool-link"
                      style={{ flex: 1 }}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectArticle?.(post);
                      }}
                    >
                      <span>{readMore}</span>
                      <ArrowRight size={16} />
                    </a>

                    {typeof onToggleSaveArticle === "function" && post.id && (
                      <button
                        type="button"
                        className={isSaved ? "submit-btn" : "clear-btn"}
                        onClick={() => onToggleSaveArticle(post.id)}
                        aria-pressed={isSaved}
                      >
                        {isSaved
                          ? activeLang === "hi"
                            ? "सेव्ड"
                            : "Saved"
                          : activeLang === "hi"
                          ? "सेव"
                          : "Save"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}