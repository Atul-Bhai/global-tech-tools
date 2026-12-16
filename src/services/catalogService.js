import { publicRequest } from "./publicApi";
import { toolsData as localToolsData } from "../data/toolsData";

export async function fetchPublicTools({
  page = 1,
  limit = 200,
  search = "",
  category = "",
  lang = "en",
} = {}) {
  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      lang: String(lang || "en"),
    });
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);

    const res = await publicRequest(`/tools?${params.toString()}`);
    if (Array.isArray(res?.data) && res.data.length > 0) {
      return {
        tools: res.data,
        meta: res.meta || null,
        source: "api",
      };
    }
  } catch {
    // Fallback to bundled local tools catalog if API is unreachable
  }

  const q = search.trim().toLowerCase();
  const filtered = (Array.isArray(localToolsData) ? localToolsData : []).filter(
    (item) => {
      const matchesCat =
        !category ||
        String(item.categorySlug || item.category || "").toLowerCase() ===
          category.toLowerCase();
      if (!matchesCat) return false;
      if (!q) return true;
      const hay = `${item.name || ""} ${item.title || ""} ${
        item.description || ""
      } ${item.slug || ""}`.toLowerCase();
      return hay.includes(q);
    }
  );

  return {
    tools: filtered,
    meta: {
      page: 1,
      limit: filtered.length,
      total: filtered.length,
      pages: 1,
    },
    source: "local",
  };
}

export async function fetchPublicBlogPosts({
  page = 1,
  limit = 12,
  lang = "en",
  category = "",
} = {}) {
  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      lang: String(lang || "en"),
    });
    if (category) params.set("category", category);

    const res = await publicRequest(`/blog?${params.toString()}`);
    return {
      posts: Array.isArray(res?.data) ? res.data : [],
      meta: res.meta || null,
    };
  } catch {
    return { posts: [], meta: null };
  }
}