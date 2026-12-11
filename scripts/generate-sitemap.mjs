import fs from "node:fs";
import path from "node:path";

const SITE_ORIGIN = "https://global.techtoolss.workers.dev";
const ROOT_DIR = process.cwd();
const OUTPUT_FILE = path.join(ROOT_DIR, "public", "sitemap.xml");

const STATIC_ROUTES = [
  "/",
  "/legal/privacy-policy",
  "/legal/terms-and-conditions",
  "/legal/disclaimer",
  "/legal/cookie-policy",
  "/legal/affiliate-disclosure",
  "/legal/faq",
  "/legal/help-support",
  "/legal/sitemap",
];

function extractMatchesFromFile(filePath, pattern) {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, "utf8");
  const values = new Set();
  for (const match of content.matchAll(pattern)) {
    if (match[1]) values.add(match[1].trim().toLowerCase());
  }
  return Array.from(values);
}

function extractToolIdsFromData(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, "utf8");
  const ids = new Set();

  for (const match of content.matchAll(/\bid:\s*["']([a-z0-9-]+)["']/gi)) {
    if (match[1]) ids.add(match[1].trim().toLowerCase());
  }

  const specsBlockMatch = content.match(/export const TOOL_SPECS\s*=\s*\[([\s\S]*?)\n\];/i);
  if (specsBlockMatch?.[1]) {
    for (const rowMatch of specsBlockMatch[1].matchAll(/^\s*\[["']([a-z0-9-]+)["']/gim)) {
      if (rowMatch[1]) ids.add(rowMatch[1].trim().toLowerCase());
    }
  }

  return Array.from(ids);
}

function extractArticleSlugsFromData(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const content = fs.readFileSync(filePath, "utf8");
  const slugs = new Set();

  for (const match of content.matchAll(/\bslug:\s*["']([a-z0-9-]+)["']/gi)) {
    if (match[1]) slugs.add(match[1].trim().toLowerCase());
  }

  const blogBlockMatch = content.match(/export const BLOG_POSTS\s*=\s*\[([\s\S]*?)\n\];/i);
  if (blogBlockMatch?.[1]) {
    for (const idMatch of blogBlockMatch[1].matchAll(/\bid:\s*["']([a-z0-9-]+)["']/gi)) {
      if (idMatch[1]) slugs.add(idMatch[1].trim().toLowerCase());
    }
  }

  return Array.from(slugs);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getRouteMeta(routePath) {
  if (routePath === "/") {
    return { changefreq: "daily", priority: "1.0" };
  }
  if (routePath.startsWith("/tools/")) {
    return { changefreq: "weekly", priority: "0.8" };
  }
  if (routePath.startsWith("/blog/")) {
    return { changefreq: "weekly", priority: "0.7" };
  }
  return { changefreq: "monthly", priority: "0.6" };
}

function buildSitemap() {
  const toolsDataPath = path.join(ROOT_DIR, "src", "data", "toolsData.js");
  const legalDataPath = path.join(ROOT_DIR, "src", "data", "legalData.js");

  const toolIds = extractToolIdsFromData(toolsDataPath);
  const articleSlugs = extractArticleSlugsFromData(toolsDataPath);
  const legalSlugs = extractMatchesFromFile(
    legalDataPath,
    /\bslug:\s*["']([a-z0-9-]+)["']/gi
  ).filter((slug) => slug !== "404");

  const today = new Date().toISOString().slice(0, 10);
  const urls = new Set(STATIC_ROUTES);

  for (const legalSlug of legalSlugs) {
    urls.add(`/legal/${legalSlug}`);
  }
  for (const id of toolIds) {
    urls.add(`/tools/${id}`);
  }
  for (const slug of articleSlugs) {
    urls.add(`/blog/${slug}`);
  }

  const urlNodes = Array.from(urls)
    .map((routePath) => {
      const loc = `${SITE_ORIGIN}${routePath === "/" ? "/" : routePath}`;
      const { changefreq, priority } = getRouteMeta(routePath);
      return [
        "  <url>",
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlNodes,
    "</urlset>",
    "",
  ].join("\n");

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, xml, "utf8");
  console.log(`Generated ${path.relative(ROOT_DIR, OUTPUT_FILE)} with ${urls.size} URLs.`);
}

buildSitemap();