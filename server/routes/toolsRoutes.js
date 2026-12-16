import express from "express";
import Tool from "../models/Tool.js";
import Category from "../models/Category.js";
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

async function logToolAction(req, action, targetId, meta = {}) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType: "Tool",
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("Tool AdminLog error:", err?.message || err);
  }
}

// GET /api/tools — Public listing (active + published) with search, category, featured, popular, sort, pagination
router.get("/", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 50,
      maxLimit: 200,
    });
    const sort = parseSort(
      req.query.sort,
      ["usageCount", "createdAt", "name.en", "slug"],
      "-usageCount"
    );

    const filter = {
      status: "active",
      isPublished: true,
    };

    if (req.query.category) {
      filter.categorySlug = String(req.query.category).trim().toLowerCase();
    }
    if (String(req.query.featured).toLowerCase() === "true") {
      filter.isFeatured = true;
    }
    if (String(req.query.popular).toLowerCase() === "true") {
      filter.isPopular = true;
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { "name.en": { $regex: q, $options: "i" } },
        { "name.hi": { $regex: q, $options: "i" } },
        { "shortDescription.en": { $regex: q, $options: "i" } },
        { slug: { $regex: q, $options: "i" } },
        { tags: { $in: [new RegExp(q, "i")] } },
      ];
    }

    const [tools, total] = await Promise.all([
      Tool.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Tool.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Tools fetched.",
      data: tools,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/tools/admin/all — Admin/Editor listing including drafts/inactive/archived (excludes deleted by default)
router.get("/admin/all", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 50,
      maxLimit: 300,
    });
    const sort = parseSort(req.query.sort, [
      "createdAt",
      "updatedAt",
      "usageCount",
      "slug",
    ]);

    const filter = {};
    if (req.query.status) {
      filter.status = String(req.query.status).trim();
    } else {
      filter.status = { $ne: "deleted" };
    }

    if (req.query.category) {
      filter.categorySlug = String(req.query.category).trim().toLowerCase();
    }
    if (req.query.published === "true") filter.isPublished = true;
    if (req.query.published === "false") filter.isPublished = false;
    if (req.query.featured === "true") filter.isFeatured = true;
    if (req.query.popular === "true") filter.isPopular = true;

    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { "name.en": { $regex: q, $options: "i" } },
        { "name.hi": { $regex: q, $options: "i" } },
        { slug: { $regex: q, $options: "i" } },
        { toolId: { $regex: q, $options: "i" } },
      ];
    }

    if (String(req.query.export || "").toLowerCase() === "csv") {
      const rows = await Tool.find(filter).sort(sort).limit(5000).lean();
      const flat = rows.map((t) => ({
        toolId: t.toolId,
        slug: t.slug,
        path: t.path,
        nameEn: t.name?.en || "",
        categorySlug: t.categorySlug,
        status: t.status,
        isPublished: t.isPublished,
        isFeatured: t.isFeatured,
        isPopular: t.isPopular,
        usageCount: t.usageCount || 0,
      }));

      const csv = toCsv(flat, [
        { key: "toolId", label: "ToolID" },
        { key: "slug", label: "Slug" },
        { key: "path", label: "Path" },
        { key: "nameEn", label: "Name (EN)" },
        { key: "categorySlug", label: "Category" },
        { key: "status", label: "Status" },
        { key: "isPublished", label: "Published" },
        { key: "isFeatured", label: "Featured" },
        { key: "isPopular", label: "Popular" },
        { key: "usageCount", label: "UsageCount" },
      ]);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="tools-export.csv"');
      return res.status(200).send(csv);
    }

    const [tools, total] = await Promise.all([
      Tool.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Tool.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Admin tools fetched.",
      data: tools,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/tools/:slug — Single tool details by slug
router.get("/:slug", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const tool = await Tool.findOne({
      slug,
      status: "active",
      isPublished: true,
    }).lean();

    if (!tool) {
      return sendError(res, {
        status: 404,
        code: "TOOL_NOT_FOUND",
        message: "Tool not found.",
      });
    }

    return sendSuccess(res, {
      status: 200,
      message: "Tool fetched.",
      data: tool,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/tools — Create new tool (Editor/Admin/Super Admin)
router.post("/", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const nameEn = String(req.body?.name?.en || req.body?.name || "").trim();
    const categorySlug = String(req.body?.categorySlug || "").trim().toLowerCase();

    if (!nameEn || !categorySlug) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Tool name (EN) and categorySlug are required.",
      });
    }

    const categoryExists = await Category.findOne({
      slug: categorySlug,
      status: { $ne: "deleted" },
    }).lean();
    if (!categoryExists) {
      return sendError(res, {
        status: 400,
        code: "INVALID_CATEGORY",
        message: "Specified category does not exist.",
      });
    }

    const slug = toSlug(req.body?.slug || nameEn);
    if (!slug) {
      return sendError(res, {
        status: 400,
        code: "INVALID_SLUG",
        message: "Valid slug could not be generated.",
      });
    }

    const toolId = String(req.body?.toolId || `tool_${slug}`).trim();
    const path = String(req.body?.path || `/tool/${slug}`).trim();

    const created = await Tool.create({
      toolId,
      slug,
      path,
      name: {
        en: nameEn,
        hi: String(req.body?.name?.hi || "").trim(),
      },
      shortDescription: {
        en: String(req.body?.shortDescription?.en || req.body?.shortDescription || "").trim(),
        hi: String(req.body?.shortDescription?.hi || "").trim(),
      },
      description: {
        en: String(req.body?.description?.en || req.body?.description || "").trim(),
        hi: String(req.body?.description?.hi || "").trim(),
      },
      categorySlug,
      workspaceType: String(req.body?.workspaceType || "general").trim(),
      icon: String(req.body?.icon || "Wrench").trim(),
      tags: Array.isArray(req.body?.tags)
        ? req.body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
        : [],
      isFeatured: Boolean(req.body?.isFeatured),
      isPopular: Boolean(req.body?.isPopular),
      isPublished: req.body?.isPublished !== undefined ? Boolean(req.body.isPublished) : true,
      status: ["active", "inactive", "archived"].includes(req.body?.status)
        ? req.body.status
        : "active",
      seo: req.body?.seo || {},
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    await logToolAction(req, "TOOL_CREATED", created._id, { slug: created.slug });

    return sendSuccess(res, {
      status: 201,
      message: "Tool created.",
      data: created,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/tools/:id — Update tool details & flags
router.put("/:id", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) {
      return sendError(res, {
        status: 404,
        code: "TOOL_NOT_FOUND",
        message: "Tool not found.",
      });
    }

    if (req.body?.name) {
      if (typeof req.body.name === "string") {
        tool.name.en = req.body.name.trim();
      } else {
        if (req.body.name.en !== undefined) tool.name.en = String(req.body.name.en).trim();
        if (req.body.name.hi !== undefined) tool.name.hi = String(req.body.name.hi).trim();
      }
    }

    if (req.body?.shortDescription) {
      if (typeof req.body.shortDescription === "string") {
        tool.shortDescription.en = req.body.shortDescription.trim();
      } else {
        if (req.body.shortDescription.en !== undefined)
          tool.shortDescription.en = String(req.body.shortDescription.en).trim();
        if (req.body.shortDescription.hi !== undefined)
          tool.shortDescription.hi = String(req.body.shortDescription.hi).trim();
      }
    }

    if (req.body?.categorySlug) {
      const catSlug = String(req.body.categorySlug).trim().toLowerCase();
      const cat = await Category.findOne({ slug: catSlug, status: { $ne: "deleted" } }).lean();
      if (!cat) {
        return sendError(res, {
          status: 400,
          code: "INVALID_CATEGORY",
          message: "Category not found.",
        });
      }
      tool.categorySlug = catSlug;
    }

    if (req.body?.icon !== undefined) tool.icon = String(req.body.icon).trim();
    if (req.body?.workspaceType !== undefined)
      tool.workspaceType = String(req.body.workspaceType).trim();
    if (req.body?.isFeatured !== undefined) tool.isFeatured = Boolean(req.body.isFeatured);
    if (req.body?.isPopular !== undefined) tool.isPopular = Boolean(req.body.isPopular);
    if (req.body?.isPublished !== undefined) tool.isPublished = Boolean(req.body.isPublished);
    if (
      req.body?.status &&
      ["active", "inactive", "archived", "deleted"].includes(req.body.status)
    ) {
      tool.status = req.body.status;
      tool.deletedAt = req.body.status === "deleted" ? new Date() : null;
    }
    if (req.body?.seo && typeof req.body.seo === "object") {
      tool.seo = { ...tool.seo?.toObject?.(), ...req.body.seo };
    }
    if (Array.isArray(req.body?.tags)) {
      tool.tags = req.body.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
    }

    tool.updatedBy = req.user._id;
    await tool.save();

    await logToolAction(req, "TOOL_UPDATED", tool._id, {
      slug: tool.slug,
      status: tool.status,
      isPublished: tool.isPublished,
    });

    return sendSuccess(res, {
      status: 200,
      message: "Tool updated.",
      data: tool,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/tools/:id — Safe soft-delete (archive/mark deleted)
router.delete("/:id", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) {
      return sendError(res, {
        status: 404,
        code: "TOOL_NOT_FOUND",
        message: "Tool not found.",
      });
    }

    tool.status = "deleted";
    tool.isPublished = false;
    tool.deletedAt = new Date();
    tool.updatedBy = req.user._id;
    await tool.save();

    await logToolAction(req, "TOOL_SOFT_DELETED", tool._id, { slug: tool.slug });

    return sendSuccess(res, {
      status: 200,
      message: "Tool moved to deleted state.",
      data: { id: tool._id, status: tool.status },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;