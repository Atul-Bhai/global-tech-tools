import express from "express";
import BlogPost from "../models/BlogPost.js";
import AdminLog from "../models/AdminLog.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
  parseSort,
} from "../middleware/errorMiddleware.js";

const router = express.Router();
const EDITOR_ROLES = ["editor", "admin", "super_admin"];

function toSlug(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toCsv(rows = [], headers = []) {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? "" : String(val);
    if (str.includes('"') || str.includes(",") || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const headerLine = headers.map((h) => escapeCell(h.label)).join(",");
  const dataLines = rows.map((row) =>
    headers.map((h) => escapeCell(row[h.key])).join(",")
  );
  return [headerLine, ...dataLines].join("\n");
}

async function logBlogAction(req, action, targetId, meta = {}) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType: "BlogPost",
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("Blog AdminLog error:", err?.message || err);
  }
}

// GET /api/blog — Public published posts with language, category, tag, search & pagination
router.get("/", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 12,
      maxLimit: 100,
    });
    const sort = parseSort(
      req.query.sort,
      ["publishedAt", "createdAt", "viewsCount", "title"],
      "-publishedAt"
    );

    const filter = { status: "published" };

    if (req.query.lang) {
      filter.lang = String(req.query.lang).trim().toLowerCase();
    }
    if (req.query.category) {
      filter.categorySlug = String(req.query.category).trim().toLowerCase();
    }
    if (req.query.tag) {
      filter.tags = String(req.query.tag).trim().toLowerCase();
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { excerpt: { $regex: q, $options: "i" } },
        { tags: { $in: [new RegExp(q, "i")] } },
      ];
    }

    const [posts, total] = await Promise.all([
      BlogPost.find(filter)
        .select("-content")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("authorId", "name")
        .lean(),
      BlogPost.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Published blog posts fetched.",
      data: posts,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/blog/admin/all — Admin/Editor post list (drafts, published, archived) + CSV export
router.get("/admin/all", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 20,
      maxLimit: 200,
    });
    const sort = parseSort(
      req.query.sort,
      ["createdAt", "updatedAt", "publishedAt", "viewsCount", "title"],
      "-createdAt"
    );

    const filter = {};
    if (req.query.status) {
      filter.status = String(req.query.status).trim();
    } else {
      filter.status = { $ne: "deleted" };
    }

    if (req.query.lang) {
      filter.lang = String(req.query.lang).trim().toLowerCase();
    }
    if (req.query.category) {
      filter.categorySlug = String(req.query.category).trim().toLowerCase();
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { slug: { $regex: q, $options: "i" } },
        { excerpt: { $regex: q, $options: "i" } },
      ];
    }

    if (String(req.query.export || "").toLowerCase() === "csv") {
      const rows = await BlogPost.find(filter).sort(sort).limit(5000).lean();
      const csv = toCsv(rows, [
        { key: "_id", label: "ID" },
        { key: "slug", label: "Slug" },
        { key: "title", label: "Title" },
        { key: "lang", label: "Language" },
        { key: "categorySlug", label: "Category" },
        { key: "status", label: "Status" },
        { key: "viewsCount", label: "Views" },
        { key: "publishedAt", label: "PublishedAt" },
      ]);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="blog-posts-export.csv"');
      return res.status(200).send(csv);
    }

    const [posts, total] = await Promise.all([
      BlogPost.find(filter)
        .select("-content")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("authorId", "name email")
        .lean(),
      BlogPost.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Admin blog posts fetched.",
      data: posts,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/blog/admin/:id — Fetch full post (including content) for editing
router.get("/admin/:id", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id).lean();
    if (!post) {
      return sendError(res, {
        status: 404,
        code: "POST_NOT_FOUND",
        message: "Blog post not found.",
      });
    }

    return sendSuccess(res, {
      status: 200,
      message: "Blog post fetched.",
      data: post,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/blog/:slug — Single published article + linked translations + safe view increment
router.get("/:slug", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const post = await BlogPost.findOneAndUpdate(
      { slug, status: "published" },
      { $inc: { viewsCount: 1 } },
      { new: true }
    )
      .populate("authorId", "name")
      .lean();

    if (!post) {
      return sendError(res, {
        status: 404,
        code: "POST_NOT_FOUND",
        message: "Article not found.",
      });
    }

    let translations = [];
    if (post.translationGroupId) {
      translations = await BlogPost.find({
        translationGroupId: post.translationGroupId,
        status: "published",
        _id: { $ne: post._id },
      })
        .select("slug title lang")
        .lean();
    }

    return sendSuccess(res, {
      status: 200,
      message: "Article fetched.",
      data: { ...post, translations },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/blog — Create new blog post (draft or published)
router.post("/", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const title = String(req.body?.title || "").trim();
    const content = String(req.body?.content || "").trim();

    if (!title || !content) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Title and content are required.",
      });
    }

    const slug = toSlug(req.body?.slug || title);
    if (!slug) {
      return sendError(res, {
        status: 400,
        code: "INVALID_SLUG",
        message: "Valid slug could not be generated.",
      });
    }

    const status = ["draft", "published", "archived"].includes(req.body?.status)
      ? req.body.status
      : "draft";

    const created = await BlogPost.create({
      slug,
      title,
      excerpt: String(req.body?.excerpt || "").trim(),
      content,
      lang: String(req.body?.lang || "en").trim().toLowerCase(),
      translationGroupId: String(req.body?.translationGroupId || slug).trim(),
      categorySlug: String(req.body?.categorySlug || "general").trim().toLowerCase(),
      tags: Array.isArray(req.body?.tags)
        ? req.body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
        : [],
      coverImage: String(req.body?.coverImage || "").trim(),
      authorId: req.user._id,
      status,
      publishedAt: status === "published" ? new Date() : null,
      seo: req.body?.seo || {},
    });

    await logBlogAction(req, "BLOG_POST_CREATED", created._id, {
      slug: created.slug,
      status: created.status,
      lang: created.lang,
    });

    return sendSuccess(res, {
      status: 201,
      message: "Blog post created.",
      data: created,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/blog/:id — Edit, publish, unpublish, archive, or restore post
router.put("/:id", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      return sendError(res, {
        status: 404,
        code: "POST_NOT_FOUND",
        message: "Blog post not found.",
      });
    }

    if (req.body?.title !== undefined) post.title = String(req.body.title).trim();
    if (req.body?.slug !== undefined) {
      const nextSlug = toSlug(req.body.slug);
      if (nextSlug) post.slug = nextSlug;
    }
    if (req.body?.excerpt !== undefined) post.excerpt = String(req.body.excerpt).trim();
    if (req.body?.content !== undefined) post.content = String(req.body.content).trim();
    if (req.body?.lang !== undefined) post.lang = String(req.body.lang).trim().toLowerCase();
    if (req.body?.translationGroupId !== undefined) {
      post.translationGroupId = String(req.body.translationGroupId).trim();
    }
    if (req.body?.categorySlug !== undefined) {
      post.categorySlug = String(req.body.categorySlug).trim().toLowerCase();
    }
    if (Array.isArray(req.body?.tags)) {
      post.tags = req.body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
    }
    if (req.body?.coverImage !== undefined) {
      post.coverImage = String(req.body.coverImage).trim();
    }

    if (
      req.body?.status &&
      ["draft", "published", "archived", "deleted"].includes(req.body.status)
    ) {
      const prevStatus = post.status;
      post.status = req.body.status;
      if (req.body.status === "published" && prevStatus !== "published" && !post.publishedAt) {
        post.publishedAt = new Date();
      }
      post.deletedAt = req.body.status === "deleted" ? new Date() : null;
    }

    if (req.body?.seo && typeof req.body.seo === "object") {
      post.seo = { ...post.seo?.toObject?.(), ...req.body.seo };
    }

    await post.save();
    await logBlogAction(req, "BLOG_POST_UPDATED", post._id, {
      slug: post.slug,
      status: post.status,
    });

    return sendSuccess(res, {
      status: 200,
      message: "Blog post updated.",
      data: post,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/blog/:id — Safe soft-delete
router.delete("/:id", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      return sendError(res, {
        status: 404,
        code: "POST_NOT_FOUND",
        message: "Blog post not found.",
      });
    }

    post.status = "deleted";
    post.deletedAt = new Date();
    await post.save();

    await logBlogAction(req, "BLOG_POST_SOFT_DELETED", post._id, { slug: post.slug });

    return sendSuccess(res, {
      status: 200,
      message: "Blog post moved to deleted state.",
      data: { id: post._id, status: post.status },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;