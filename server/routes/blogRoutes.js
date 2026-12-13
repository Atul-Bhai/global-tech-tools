import express from "express";
import BlogPost from "../models/BlogPost.js";
import AdminLog from "../models/AdminLog.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/blog — List published articles with search/category filter
router.get("/", async (req, res, next) => {
  try {
    const { q = "", category = "", tag = "", page = "1", limit = "20" } = req.query;
    const filter = { status: "published" };

    if (category && category !== "all") {
      filter.categorySlug = String(category).toLowerCase().trim();
    }
    if (tag) {
      filter.tags = String(tag).toLowerCase().trim();
    }
    if (String(q).trim()) {
      const rx = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { "title.en": rx },
        { "title.hi": rx },
        { "excerpt.en": rx },
        { "excerpt.hi": rx },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [posts, total] = await Promise.all([
      BlogPost.find(filter)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      BlogPost.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      total,
      page: pageNum,
      posts: posts.map((p) => ({ ...p, id: p.slug })),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/blog/:slug — Single article
router.get("/:slug", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").toLowerCase().trim();
    const post = await BlogPost.findOneAndUpdate(
      { slug, status: "published" },
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).lean();

    if (!post) {
      return res.status(404).json({ success: false, message: "Article not found." });
    }

    return res.json({ success: true, post: { ...post, id: post.slug } });
  } catch (err) {
    return next(err);
  }
});

// POST /api/blog — Admin create post
router.post(
  "/",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const body = req.body || {};
      const cleanSlug = String(body.slug || body.title?.en || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      if (!cleanSlug || !body.title?.en || !body.content?.en) {
        return res.status(400).json({
          success: false,
          message: "Article slug, English title, and English content are required.",
        });
      }

      const post = await BlogPost.create({
        ...body,
        slug: cleanSlug,
      });

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "CREATE_BLOG_POST",
        resourceType: "blog",
        resourceId: post.slug,
      });

      return res.status(201).json({ success: true, post });
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/blog/:id — Admin update post
router.put(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
        ? { _id: req.params.id }
        : { slug: req.params.id.toLowerCase() };

      const updated = await BlogPost.findOneAndUpdate(query, req.body, {
        new: true,
        runValidators: true,
      });

      if (!updated) {
        return res.status(404).json({ success: false, message: "Article not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "UPDATE_BLOG_POST",
        resourceType: "blog",
        resourceId: updated.slug,
      });

      return res.json({ success: true, post: updated });
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/blog/:id — Admin delete post
router.delete(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin"),
  async (req, res, next) => {
    try {
      const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
        ? { _id: req.params.id }
        : { slug: req.params.id.toLowerCase() };

      const deleted = await BlogPost.findOneAndDelete(query);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Article not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "DELETE_BLOG_POST",
        resourceType: "blog",
        resourceId: deleted.slug,
      });

      return res.json({ success: true, message: "Article deleted." });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;