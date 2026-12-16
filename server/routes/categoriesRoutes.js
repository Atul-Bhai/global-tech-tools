import express from "express";
import Category from "../models/Category.js";
import Tool from "../models/Tool.js";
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

async function logCategoryAction(req, action, targetId, meta = {}) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType: "Category",
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("Category AdminLog error:", err?.message || err);
  }
}

// GET /api/categories — Public active categories ordered by sortOrder
router.get("/", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 50,
      maxLimit: 200,
    });
    const sort = parseSort(req.query.sort, ["sortOrder", "createdAt", "slug"], "sortOrder");

    const filter = { status: "active" };
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { "name.en": { $regex: q, $options: "i" } },
        { "name.hi": { $regex: q, $options: "i" } },
        { slug: { $regex: q, $options: "i" } },
      ];
    }

    const [categories, total] = await Promise.all([
      Category.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Category.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Categories fetched.",
      data: categories,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/categories/admin/all — Admin listing of non-deleted categories
router.get("/admin/all", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const filter = req.query.status
      ? { status: String(req.query.status).trim() }
      : { status: { $ne: "deleted" } };

    const categories = await Category.find(filter)
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    return sendSuccess(res, {
      status: 200,
      message: "Admin categories fetched.",
      data: categories,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/categories — Create category
router.post("/", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const nameEn = String(req.body?.name?.en || req.body?.name || "").trim();
    if (!nameEn) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Category name (EN) is required.",
      });
    }

    const slug = toSlug(req.body?.slug || nameEn);
    if (!slug) {
      return sendError(res, {
        status: 400,
        code: "INVALID_SLUG",
        message: "Valid slug is required.",
      });
    }

    const created = await Category.create({
      slug,
      name: {
        en: nameEn,
        hi: String(req.body?.name?.hi || "").trim(),
      },
      description: {
        en: String(req.body?.description?.en || req.body?.description || "").trim(),
        hi: String(req.body?.description?.hi || "").trim(),
      },
      icon: String(req.body?.icon || "Layers").trim(),
      sortOrder: Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body.sortOrder) : 0,
      status: ["active", "inactive", "archived"].includes(req.body?.status)
        ? req.body.status
        : "active",
      seo: req.body?.seo || {},
    });

    await logCategoryAction(req, "CATEGORY_CREATED", created._id, { slug: created.slug });

    return sendSuccess(res, {
      status: 201,
      message: "Category created.",
      data: created,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/categories/:id — Update or reorder category
router.put("/:id", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return sendError(res, {
        status: 404,
        code: "CATEGORY_NOT_FOUND",
        message: "Category not found.",
      });
    }

    if (req.body?.name) {
      if (typeof req.body.name === "string") {
        category.name.en = req.body.name.trim();
      } else {
        if (req.body.name.en !== undefined) category.name.en = String(req.body.name.en).trim();
        if (req.body.name.hi !== undefined) category.name.hi = String(req.body.name.hi).trim();
      }
    }

    if (req.body?.icon !== undefined) category.icon = String(req.body.icon).trim();
    if (req.body?.sortOrder !== undefined && Number.isFinite(Number(req.body.sortOrder))) {
      category.sortOrder = Number(req.body.sortOrder);
    }
    if (
      req.body?.status &&
      ["active", "inactive", "archived", "deleted"].includes(req.body.status)
    ) {
      category.status = req.body.status;
      category.deletedAt = req.body.status === "deleted" ? new Date() : null;
    }
    if (req.body?.seo && typeof req.body.seo === "object") {
      category.seo = { ...category.seo?.toObject?.(), ...req.body.seo };
    }

    await category.save();
    await logCategoryAction(req, "CATEGORY_UPDATED", category._id, {
      slug: category.slug,
      status: category.status,
      sortOrder: category.sortOrder,
    });

    return sendSuccess(res, {
      status: 200,
      message: "Category updated.",
      data: category,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/categories/:id — Safe delete only when no active tools reference it
router.delete("/:id", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return sendError(res, {
        status: 404,
        code: "CATEGORY_NOT_FOUND",
        message: "Category not found.",
      });
    }

    const activeToolsCount = await Tool.countDocuments({
      categorySlug: category.slug,
      status: { $ne: "deleted" },
    });

    if (activeToolsCount > 0) {
      return sendError(res, {
        status: 409,
        code: "CATEGORY_IN_USE",
        message: `Cannot delete category because ${activeToolsCount} tool(s) are assigned to it.`,
      });
    }

    category.status = "deleted";
    category.deletedAt = new Date();
    await category.save();

    await logCategoryAction(req, "CATEGORY_DELETED", category._id, { slug: category.slug });

    return sendSuccess(res, {
      status: 200,
      message: "Category deleted safely.",
      data: { id: category._id, status: category.status },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;