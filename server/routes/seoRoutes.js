import express from "express";
import SEORecord from "../models/SEORecord.js";
import Redirect from "../models/Redirect.js";
import Tool from "../models/Tool.js";
import Category from "../models/Category.js";
import BlogPost from "../models/BlogPost.js";
import AdminLog from "../models/AdminLog.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
} from "../middleware/errorMiddleware.js";

const router = express.Router();
const EDITOR_ROLES = ["editor", "admin", "super_admin"];
const ADMIN_ONLY_ROLES = ["admin", "super_admin"];

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function logSeoAction(req, action, targetId, meta = {}) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType: "SEO",
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("SEO AdminLog error:", err?.message || err);
  }
}

// GET /api/seo/meta?path=/tool/json-formatter — Public SEO lookup for any route
router.get("/meta", async (req, res, next) => {
  try {
    const routePath = String(req.query.path || "/").trim();
    const record = await SEORecord.findOne({ routePath }).lean();

    return sendSuccess(res, {
      status: 200,
      message: "SEO metadata fetched.",
      data: record || null,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/seo/sitemap.xml — Dynamic XML sitemap from active tools, categories & published blogs
router.get("/sitemap.xml", async (req, res, next) => {
  try {
    const baseUrl = String(
      process.env.SITE_URL || "https://global.techtoolss.workers.dev"
    ).replace(/\/+$/, "");

    const [categories, tools, posts] = await Promise.all([
      Category.find({ status: "active", "seo.noIndex": { $ne: true } })
        .select("slug updatedAt")
        .lean(),
      Tool.find({ status: "active", isPublished: true })
        .select("path slug updatedAt seo.robots")
        .lean(),
      BlogPost.find({ status: "published" })
        .select("slug updatedAt publishedAt seo.robots")
        .lean(),
    ]);

    const urls = [
      { loc: `${baseUrl}/`, changefreq: "daily", priority: "1.0" },
      { loc: `${baseUrl}/tools`, changefreq: "daily", priority: "0.9" },
      { loc: `${baseUrl}/blog`, changefreq: "daily", priority: "0.8" },
    ];

    for (const cat of categories) {
      urls.push({
        loc: `${baseUrl}/category/${cat.slug}`,
        lastmod: cat.updatedAt ? new Date(cat.updatedAt).toISOString() : undefined,
        changefreq: "weekly",
        priority: "0.8",
      });
    }

    for (const tool of tools) {
      if (String(tool.seo?.robots || "").includes("noindex")) continue;
      const toolPath = tool.path?.startsWith("/") ? tool.path : `/tool/${tool.slug}`;
      urls.push({
        loc: `${baseUrl}${toolPath}`,
        lastmod: tool.updatedAt ? new Date(tool.updatedAt).toISOString() : undefined,
        changefreq: "weekly",
        priority: "0.8",
      });
    }

    for (const post of posts) {
      if (String(post.seo?.robots || "").includes("noindex")) continue;
      const lastDate = post.updatedAt || post.publishedAt;
      urls.push({
        loc: `${baseUrl}/blog/${post.slug}`,
        lastmod: lastDate ? new Date(lastDate).toISOString() : undefined,
        changefreq: "weekly",
        priority: "0.7",
      });
    }

    const xmlEntries = urls
      .map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${
          u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ""
        }
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
      )
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlEntries}
</urlset>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    return res.status(200).send(xml);
  } catch (err) {
    return next(err);
  }
});

// GET /api/seo/admin/records — Paginated SEO records list
router.get("/admin/records", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 30,
      maxLimit: 200,
    });

    const filter = {};
    if (req.query.entityType) {
      filter.entityType = String(req.query.entityType).trim();
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { routePath: { $regex: q, $options: "i" } },
        { metaTitle: { $regex: q, $options: "i" } },
      ];
    }

    const [records, total] = await Promise.all([
      SEORecord.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      SEORecord.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "SEO records fetched.",
      data: records,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/seo/admin/records — Create or update SEO metadata for a routePath
router.put("/admin/records", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const routePath = String(req.body?.routePath || "").trim();
    if (!routePath || !routePath.startsWith("/")) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "routePath starting with '/' is required.",
      });
    }

    const record = await SEORecord.findOneAndUpdate(
      { routePath },
      {
        routePath,
        entityType: ["page", "tool", "category", "blog", "affiliate"].includes(
          req.body?.entityType
        )
          ? req.body.entityType
          : "page",
        metaTitle: String(req.body?.metaTitle || "").trim(),
        metaDescription: String(req.body?.metaDescription || "").trim(),
        canonicalUrl: String(req.body?.canonicalUrl || "").trim(),
        ogImage: String(req.body?.ogImage || "").trim(),
        robots: String(req.body?.robots || "index, follow").trim(),
        structuredData: req.body?.structuredData ?? null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await logSeoAction(req, "SEO_RECORD_SAVED", record._id, { routePath });

    return sendSuccess(res, {
      status: 200,
      message: "SEO record saved.",
      data: record,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/seo/admin/redirects — List URL redirects
router.get(
  "/admin/redirects",
  protect,
  requireRole(ADMIN_ONLY_ROLES),
  async (req, res, next) => {
    try {
      const redirects = await Redirect.find({}).sort({ createdAt: -1 }).lean();
      return sendSuccess(res, {
        status: 200,
        message: "Redirects fetched.",
        data: redirects,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// POST /api/seo/admin/redirects — Create or update a 301/302 redirect
router.post(
  "/admin/redirects",
  protect,
  requireRole(ADMIN_ONLY_ROLES),
  async (req, res, next) => {
    try {
      const fromPath = String(req.body?.fromPath || "").trim();
      const toUrl = String(req.body?.toUrl || "").trim();
      const statusCode = Number(req.body?.statusCode) === 302 ? 302 : 301;

      if (!fromPath.startsWith("/") || !toUrl) {
        return sendError(res, {
          status: 400,
          code: "VALIDATION_ERROR",
          message: "fromPath (starting with '/') and toUrl are required.",
        });
      }

      if (fromPath === toUrl) {
        return sendError(res, {
          status: 400,
          code: "REDIRECT_LOOP",
          message: "fromPath and toUrl cannot be identical.",
        });
      }

      const redirect = await Redirect.findOneAndUpdate(
        { fromPath },
        {
          fromPath,
          toUrl,
          statusCode,
          isActive: req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      await logSeoAction(req, "REDIRECT_SAVED", redirect._id, {
        fromPath,
        toUrl,
        statusCode,
      });

      return sendSuccess(res, {
        status: 201,
        message: "Redirect saved.",
        data: redirect,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/seo/admin/redirects/:id — Deactivate redirect safely
router.delete(
  "/admin/redirects/:id",
  protect,
  requireRole(ADMIN_ONLY_ROLES),
  async (req, res, next) => {
    try {
      const redirect = await Redirect.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
      );
      if (!redirect) {
        return sendError(res, {
          status: 404,
          code: "NOT_FOUND",
          message: "Redirect not found.",
        });
      }

      await logSeoAction(req, "REDIRECT_DEACTIVATED", redirect._id, {
        fromPath: redirect.fromPath,
      });

      return sendSuccess(res, {
        status: 200,
        message: "Redirect deactivated.",
        data: redirect,
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;