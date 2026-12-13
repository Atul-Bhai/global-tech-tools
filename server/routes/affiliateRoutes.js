import express from "express";
import AffiliateProduct from "../models/AffiliateProduct.js";
import AffiliateClick from "../models/AffiliateClick.js";
import AdminLog from "../models/AdminLog.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/affiliate — Public active affiliate products
router.get("/", async (req, res, next) => {
  try {
    const { category = "", featured = "" } = req.query;
    const filter = { isActive: true };
    if (category && category !== "all") {
      filter.category = String(category).toLowerCase().trim();
    }
    if (featured === "true") {
      filter.isFeatured = true;
    }

    const products = await AffiliateProduct.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      products: products.map((p) => ({
        ...p,
        id: p.slug,
        url: p.affiliateUrl,
      })),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/affiliate/:slug/click — Track real outbound click
router.post("/:slug/click", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").toLowerCase().trim();
    const { sourcePage = "/", deviceType = "unknown" } = req.body || {};

    const product = await AffiliateProduct.findOneAndUpdate(
      { slug },
      { $inc: { clicksCount: 1 } },
      { new: true }
    );

    await AffiliateClick.create({
      productId: product?._id || null,
      productSlug: slug,
      sourcePage: String(sourcePage).slice(0, 200),
      referrer: String(req.get("referer") || "").slice(0, 250),
      deviceType: ["mobile", "tablet", "desktop"].includes(deviceType)
        ? deviceType
        : "unknown",
    });

    return res.status(201).json({
      success: true,
      clicksCount: product?.clicksCount ?? 1,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/affiliate — Admin create affiliate product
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

      if (!cleanSlug || !body.name?.en || !body.merchant || !body.affiliateUrl) {
        return res.status(400).json({
          success: false,
          message: "Slug, English name, merchant, and affiliateUrl are required.",
        });
      }

      const created = await AffiliateProduct.create({
        ...body,
        slug: cleanSlug,
      });

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "CREATE_AFFILIATE_PRODUCT",
        resourceType: "affiliate",
        resourceId: created.slug,
      });

      return res.status(201).json({ success: true, product: created });
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/affiliate/:id — Admin update affiliate product
router.put(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
        ? { _id: req.params.id }
        : { slug: req.params.id.toLowerCase() };

      const updated = await AffiliateProduct.findOneAndUpdate(query, req.body, {
        new: true,
        runValidators: true,
      });

      if (!updated) {
        return res.status(404).json({ success: false, message: "Affiliate product not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "UPDATE_AFFILIATE_PRODUCT",
        resourceType: "affiliate",
        resourceId: updated.slug,
      });

      return res.json({ success: true, product: updated });
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/affiliate/:id — Admin delete affiliate product
router.delete(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin"),
  async (req, res, next) => {
    try {
      const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
        ? { _id: req.params.id }
        : { slug: req.params.id.toLowerCase() };

      const deleted = await AffiliateProduct.findOneAndDelete(query);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Affiliate product not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "DELETE_AFFILIATE_PRODUCT",
        resourceType: "affiliate",
        resourceId: deleted.slug,
      });

      return res.json({ success: true, message: "Affiliate product deleted." });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;