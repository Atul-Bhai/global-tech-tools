const RAW_BASE = (
  import.meta.env.VITE_API_URL || "https://global-tech-tools.onrender.com/api"
)
  .trim()
  .replace(/\/+$/, "");

const API_BASE = RAW_BASE.endsWith("/api") ? RAW_BASE : `${RAW_BASE}/api`;

function getStoredToken() {
  try {
    return localStorage.getItem("gtt_token") || sessionStorage.getItem("gtt_token") || "";
  } catch {
    return "";
  }
}

export async function adminRequest(path, options = {}) {
  const token = getStoredToken();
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

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("text/csv")) {
    if (!response.ok) {
      throw new Error(`Export failed with status ${response.status}`);
    }
    return await response.text();
  }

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
    err.code = payload?.code || "API_ERROR";
    throw err;
  }

  return payload;
}

export function downloadCsv(csvText, filename = "export.csv") {
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}