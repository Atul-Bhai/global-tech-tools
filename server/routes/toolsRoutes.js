import express from "express";
import Tool from "../models/Tool.js";
import UsageLog from "../models/UsageLog.js";
import AdminLog from "../models/AdminLog.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/tools — Search, filter, sort & paginate published tools
router.get("/", async (req, res, next) => {
  try {
    const {
      q = "",
      category = "",
      section = "",
      sort = "order",
      page = "1",
      limit = "200",
    } = req.query;

    const filter = { isActive: true, status: "published" };

    if (category && category !== "all") {
      filter.category = String(category).toLowerCase().trim();
    }

    if (section === "popular") filter.isPopular = true;
    if (section === "trending") filter.isTrending = true;
    if (section === "featured") filter.isFeatured = true;
    if (section === "ai") filter.isAiTool = true;

    const cleanQ = String(q || "").trim();
    if (cleanQ) {
      const safeRegex = new RegExp(cleanQ.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { slug: safeRegex },
        { "name.en": safeRegex },
        { "name.hi": safeRegex },
        { "desc.en": safeRegex },
        { "desc.hi": safeRegex },
        { category: safeRegex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(500, Math.max(1, parseInt(limit, 10) || 200));
    const skip = (pageNum - 1) * limitNum;

    const sortMap = {
      order: { order: 1, createdAt: 1 },
      popular: { usageCount: -1, order: 1 },
      recent: { createdAt: -1 },
      name: { "name.en": 1 },
    };
    const sortQuery = sortMap[sort] || sortMap.order;

    const [items, total] = await Promise.all([
      Tool.find(filter).sort(sortQuery).skip(skip).limit(limitNum).lean(),
      Tool.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      tools: items.map((t) => ({ ...t, id: t.slug })),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/tools/:slug — Single tool details
router.get("/:slug", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").toLowerCase().trim();
    const tool = await Tool.findOne({ slug, isActive: true, status: "published" }).lean();
    if (!tool) {
      return res.status(404).json({ success: false, message: "Tool not found." });
    }
    return res.json({ success: true, tool: { ...tool, id: tool.slug } });
  } catch (err) {
    return next(err);
  }
});

// POST /api/tools/:slug/use — Record real tool usage event
router.post("/:slug/use", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").toLowerCase().trim();
    const { category = "general", action = "run", lang = "en", deviceType = "unknown" } =
      req.body || {};

    await Promise.all([
      Tool.updateOne({ slug }, { $inc: { usageCount: 1 } }),
      UsageLog.create({
        userId: req.user?._id || null,
        toolSlug: slug,
        category: String(category).toLowerCase(),
        action: String(action).slice(0, 40),
        lang: lang === "hi" ? "hi" : "en",
        deviceType: ["mobile", "tablet", "desktop"].includes(deviceType)
          ? deviceType
          : "unknown",
        referrerSource: String(req.get("referer") || "direct").slice(0, 200),
      }),
    ]);

    return res.status(201).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// POST /api/tools — Admin add tool metadata
router.post(
  "/",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const body = req.body || {};
      const cleanSlug = String(body.slug || body.name?.en || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      if (!cleanSlug || !body.name?.en || !body.category) {
        return res.status(400).json({
          success: false,
          message: "Tool slug, English name, and category are required.",
        });
      }

      const created = await Tool.create({
        ...body,
        slug: cleanSlug,
        category: String(body.category).toLowerCase().trim(),
      });

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "CREATE_TOOL",
        resourceType: "tool",
        resourceId: created.slug,
      });

      return res.status(201).json({ success: true, tool: created });
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/tools/:id — Admin update tool
router.put(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
        ? { _id: req.params.id }
        : { slug: req.params.id.toLowerCase() };

      const updated = await Tool.findOneAndUpdate(query, req.body, {
        new: true,
        runValidators: true,
      });

      if (!updated) {
        return res.status(404).json({ success: false, message: "Tool not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "UPDATE_TOOL",
        resourceType: "tool",
        resourceId: updated.slug,
      });

      return res.json({ success: true, tool: updated });
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/tools/:id — Admin delete tool
router.delete(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin"),
  async (req, res, next) => {
    try {
      const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
        ? { _id: req.params.id }
        : { slug: req.params.id.toLowerCase() };

      const deleted = await Tool.findOneAndDelete(query);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Tool not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "DELETE_TOOL",
        resourceType: "tool",
        resourceId: deleted.slug,
      });

      return res.json({ success: true, message: "Tool deleted." });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;