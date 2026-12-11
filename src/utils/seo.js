const DEFAULT_SITE_ORIGIN = "https://globaltechtools.com";

function resolveSiteOrigin() {
  if (typeof window !== "undefined" && window.__GTT_SITE_ORIGIN__) {
    return String(window.__GTT_SITE_ORIGIN__).replace(/\/+$/, "");
  }
  return DEFAULT_SITE_ORIGIN;
}

function upsertMeta(selector, attrName, attrValue, content) {
  if (typeof document === "undefined" || content === undefined || content === null) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", String(content));
}

function upsertLink(selector, rel, href, extraAttrs = {}) {
  if (typeof document === "undefined" || !href) return;
  let link = document.head.querySelector(selector);
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", rel);
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
  Object.entries(extraAttrs).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      link.setAttribute(k, String(v));
    }
  });
}

function upsertJsonLd(id, data) {
  if (typeof document === "undefined") return;
  let script = document.getElementById(id);
  if (!data) {
    if (script && script.parentNode) {
      script.parentNode.removeChild(script);
    }
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = id;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function applyPageSeo({
  lang = "en",
  path = "/",
  canonicalPath,
  title,
  description,
  type = "website",
  siteName = "Global Tech Tools",
  image,
  jsonLd = null,
}) {
  if (typeof document === "undefined") return;

  const activeLang = lang === "hi" ? "hi" : "en";
  document.documentElement.lang = activeLang;

  const origin = resolveSiteOrigin();
  const rawPath = canonicalPath || path || "/";
  const cleanPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const canonicalUrl = `${origin}${cleanPath}`;

  if (title) {
    document.title = title;
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
  }

  if (description) {
    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta('meta[property="og:description"]', "property", "og:description", description);
    upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
  }

  upsertMeta('meta[property="og:type"]', "property", "og:type", type);
  upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
  upsertMeta('meta[property="og:site_name"]', "property", "og:site_name", siteName);
  upsertMeta(
    'meta[property="og:locale"]',
    "property",
    "og:locale",
    activeLang === "hi" ? "hi_IN" : "en_US"
  );
  upsertMeta(
    'meta[name="twitter:card"]',
    "name",
    "twitter:card",
    image ? "summary_large_image" : "summary"
  );

  if (image) {
    const absImage = /^https?:\/\//i.test(image)
      ? image
      : `${origin}${image.startsWith("/") ? image : `/${image}`}`;
    upsertMeta('meta[property="og:image"]', "property", "og:image", absImage);
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", absImage);
  }

  upsertLink('link[rel="canonical"]', "canonical", canonicalUrl);
  upsertLink('link[rel="alternate"][hreflang="x-default"]', "alternate", canonicalUrl, {
    hreflang: "x-default",
  });

  upsertJsonLd("gtt-page-jsonld", jsonLd);
}