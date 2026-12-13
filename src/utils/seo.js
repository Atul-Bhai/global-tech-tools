function upsertMeta(selector, attrName, attrValue, content) {
  if (typeof document === "undefined" || !content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href) {
  if (typeof document === "undefined" || !href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function applySeoMetadata({
  title = "Global Tech Tools",
  description = "",
  canonicalUrl = "",
  ogImage = "/logo.jpeg",
  noIndex = false,
  lang = "en",
} = {}) {
  if (typeof document === "undefined") return;

  document.documentElement.lang = lang === "hi" ? "hi" : "en";
  if (title) {
    document.title = title;
  }

  if (description) {
    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta('meta[property="og:description"]', "property", "og:description", description);
  }

  if (title) {
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
  }

  if (ogImage) {
    upsertMeta('meta[property="og:image"]', "property", "og:image", ogImage);
  }

  const resolvedCanonical =
    canonicalUrl || (typeof window !== "undefined" ? window.location.href : "");
  if (resolvedCanonical) {
    upsertCanonical(resolvedCanonical);
    upsertMeta('meta[property="og:url"]', "property", "og:url", resolvedCanonical);
  }

  upsertMeta(
    'meta[name="robots"]',
    "name",
    "robots",
    noIndex ? "noindex, nofollow" : "index, follow"
  );
}

export function applyPageSeo(options = {}) {
  return applySeoMetadata(options);
}