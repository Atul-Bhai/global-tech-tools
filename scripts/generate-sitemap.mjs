import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const SITE_URL = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  "https://global.techtoolss.workers.dev"
).replace(/\/+$/, "");

const STATIC_ROUTES = [
  "/",
  "/tools",
  "/categories",
  "/popular",
  "/trending",
  "/blog",
  "/about",
  "/contact",
];

const LEGAL_SLUGS = [
  "privacy-policy",
  "terms-of-service",
  "disclaimer",
  "affiliate-disclosure",
  "cookie-policy",
  "dmca",
  "faq",
  "help-center",
];

function escapeXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function loadOptionalData() {
  const toolSlugs = new Set();
  const blogSlugs = new Set();

  const toolsDataPath = path.join(projectRoot, "src", "data", "toolsData.js");
  if (fs.existsSync(toolsDataPath)) {
    try {
      const mod = await import(pathToFileURL(toolsDataPath).href);
      if (Array.isArray(mod.TOOLS_DATA)) {
        for (const item of mod.TOOLS_DATA) {
          if (item?.id) toolSlugs.add(String(item.id).trim());
        }
      }
      if (Array.isArray(mod.BLOG_POSTS)) {
        for (const post of mod.BLOG_POSTS) {
          if (post?.id) blogSlugs.add(String(post.id).trim());
        }
      }
    } catch {
      // Proceed with static routes if module import is not applicable
    }
  }

  return {
    toolSlugs: Array.from(toolSlugs),
    blogSlugs: Array.from(blogSlugs),
  };
}

async function run() {
  const { toolSlugs, blogSlugs } = await loadOptionalData();
  const today = new Date().toISOString().slice(0, 10);

  const allPaths = new Set([
    ...STATIC_ROUTES,
    ...LEGAL_SLUGS.map((slug) => `/legal/${slug}`),
    ...toolSlugs.map((slug) => `/tools/${slug}`),
    ...blogSlugs.map((slug) => `/blog/${slug}`),
  ]);

  const entries = Array.from(allPaths).map((routePath) => {
    const cleanPath = routePath.startsWith("/") ? routePath : `/${routePath}`;
    const loc = `${SITE_URL}${cleanPath === "/" ? "/" : cleanPath}`;
    const priority = cleanPath === "/" ? "1.0" : cleanPath.startsWith("/tools/") ? "0.8" : "0.6";
    const changefreq = cleanPath === "/" ? "daily" : "weekly";

    return [
      "  <url>",
      `    <loc>${escapeXml(loc)}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      "  </url>",
    ].join("\n");
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");

  const publicDir = path.join(projectRoot, "public");
  fs.mkdirSync(publicDir, { recursive: true });
  const outPath = path.join(publicDir, "sitemap.xml");
  fs.writeFileSync(outPath, xml, "utf8");
  console.log(`Generated ${allPaths.size} sitemap URLs at ${outPath}`);
}

run().catch((err) => {
  console.error("Sitemap generation failed:", err?.message || err);
  process.exit(1);
});