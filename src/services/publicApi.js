const RAW_BASE = (
  import.meta.env.VITE_API_URL || "https://global-tech-tools.onrender.com/api"
)
  .trim()
  .replace(/\/+$/, "");

const API_BASE = RAW_BASE.endsWith("/api") ? RAW_BASE : `${RAW_BASE}/api`;

function getToken() {
  try {
    return localStorage.getItem("gtt_token") || sessionStorage.getItem("gtt_token") || "";
  } catch {
    return "";
  }
}

export async function publicRequest(path, options = {}) {
  const token = getToken();
  const cleanPath = path.startsWith("/api")
    ? path.slice(4)
    : path.startsWith("/")
    ? path
    : `/${path}`;

  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${cleanPath}`, {
    method: options.method || "GET",
    credentials: "include",
    headers,
    body:
      options.body instanceof FormData
        ? options.body
        : options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    const err = new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    throw err;
  }

  return payload;
}

export function trackToolRun({ toolSlug, categorySlug = "", lang = "en", status = "success", durationMs = 0 }) {
  if (!toolSlug) return Promise.resolve();
  return publicRequest("/tracking/tool-usage", {
    method: "POST",
    body: { toolSlug, categorySlug, lang, status, durationMs },
  }).catch(() => {});
}

export function trackAffiliateClick({ productId, campaign = "", sourcePage = "", utm = {} }) {
  if (!productId) return Promise.resolve();
  return publicRequest("/affiliate/click", {
    method: "POST",
    body: {
      productId,
      campaign,
      sourcePage: sourcePage || (typeof window !== "undefined" ? window.location.pathname : ""),
      utm,
    },
  }).catch(() => {});
}