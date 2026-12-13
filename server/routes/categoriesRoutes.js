import express from "express";
import Category from "../models/Category.js";
import Tool from "../models/Tool.js";
import AdminLog from "../models/AdminLog.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/categories — Public active categories + live tool counts
router.get("/", async (req, res, next) => {
  try {
    const includeInactive = req.query.all === "true";
    const filter = includeInactive ? {} : { isActive: true };

    const [categories, counts] = await Promise.all([
      Category.find(filter).sort({ order: 1, createdAt: 1 }).lean(),
      Tool.aggregate([
        { $match: { isActive: true, status: "published" } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));

    return res.json({
      success: true,
      categories: categories.map((cat) => ({
        ...cat,
        id: cat.slug,
        toolCount: countMap[cat.slug] || 0,
      })),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/categories — Admin create category
router.post(
  "/",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const { slug, name, desc, icon, imageUrl, order, isActive, seo } = req.body || {};
      const cleanSlug = String(slug || name?.en || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      if (!cleanSlug || !name?.en) {
        return res.status(400).json({
          success: false,
          message: "Category slug and English name (name.en) are required.",
        });
      }

      const category = await Category.create({
        slug: cleanSlug,
        name: { en: String(name.en).trim(), hi: String(name.hi || name.en).trim() },
        desc: { en: String(desc?.en || "").trim(), hi: String(desc?.hi || "").trim() },
        icon: String(icon || "Wrench").trim(),
        imageUrl: String(imageUrl || "").trim(),
        order: Number.isFinite(Number(order)) ? Number(order) : 0,
        isActive: isActive !== false,
        seo: seo || {},
      });

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "CREATE_CATEGORY",
        resourceType: "category",
        resourceId: category.slug,
        details: `Created category ${category.slug}`,
      });

      return res.status(201).json({ success: true, category });
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/categories/:id — Admin update category
router.put(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
        ? { _id: req.params.id }
        : { slug: req.params.id.toLowerCase() };

      const updated = await Category.findOneAndUpdate(query, req.body, {
        new: true,
        runValidators: true,
      });

      if (!updated) {
        return res.status(404).json({ success: false, message: "Category not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "UPDATE_CATEGORY",
        resourceType: "category",
        resourceId: updated.slug,
      });

      return res.json({ success: true, category: updated });
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/categories/:id — Admin delete category
router.delete(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin"),
  async (req, res, next) => {
    try {
      const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
        ? { _id: req.params.id }
        : { slug: req.params.id.toLowerCase() };

      const deleted = await Category.findOneAndDelete(query);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Category not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "DELETE_CATEGORY",
        resourceType: "category",
        resourceId: deleted.slug,
      });

      return res.json({ success: true, message: "Category deleted." });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;