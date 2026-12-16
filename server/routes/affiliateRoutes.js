import express from "express";
import crypto from "crypto";
import AffiliateProduct from "../models/AffiliateProduct.js";
import AffiliateClick from "../models/AffiliateClick.js";
import SiteSettings from "../models/SiteSettings.js";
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
const ADMIN_ONLY_ROLES = ["admin", "super_admin"];

const DEFAULT_DISCLOSURE =
  "Disclosure: Some links on this page are affiliate links. If you purchase through them, we may earn a commission at no extra cost to you.";

function toSlug(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isSafeHttpUrl(raw = "") {
  try {
    const parsed = new URL(String(raw || "").trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function detectDeviceType(userAgent = "") {
  const ua = String(userAgent).toLowerCase();
  if (!ua) return "unknown";
  if (/tablet|ipad/.test(ua)) return "tablet";
  if (/mobile|android|iphone|ipod/.test(ua)) return "mobile";
  return "desktop";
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

async function logAffiliateAction(req, action, targetId, meta = {}) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType: "AffiliateProduct",
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("Affiliate AdminLog error:", err?.message || err);
  }
}

// GET /api/affiliate/products — Public active affiliate products with disclosure
router.get("/products", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 24,
      maxLimit: 100,
    });
    const sort = parseSort(
      req.query.sort,
      ["createdAt", "clickCount", "price", "name"],
      "-isFeatured,-createdAt"
    );

    const filter = {
      status: "active",
      $or: [{ offerExpiresAt: null }, { offerExpiresAt: { $gt: new Date() } }],
    };

    if (req.query.category) {
      filter.categorySlug = String(req.query.category).trim().toLowerCase();
    }
    if (String(req.query.featured).toLowerCase() === "true") {
      filter.isFeatured = true;
    }
    if (req.query.country) {
      filter.countries = String(req.query.country).trim().toUpperCase();
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$and = [
        {
          $or: [
            { name: { $regex: q, $options: "i" } },
            { description: { $regex: q, $options: "i" } },
            { merchantName: { $regex: q, $options: "i" } },
          ],
        },
      ];
    }

    const [products, total, settings] = await Promise.all([
      AffiliateProduct.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      AffiliateProduct.countDocuments(filter),
      SiteSettings.findOne({ key: "global" }).select("affiliateDisclosure").lean(),
    ]);

    const globalDisclosure = settings?.affiliateDisclosure || DEFAULT_DISCLOSURE;

    return sendSuccess(res, {
      status: 200,
      message: "Affiliate products fetched.",
      data: {
        disclosure: globalDisclosure,
        items: products.map((item) => ({
          ...item,
          disclosureText: item.disclosureText || globalDisclosure,
        })),
      },
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/affiliate/click — Track real outbound click & return validated target URL
router.post("/click", async (req, res, next) => {
  try {
    const slug = String(req.body?.productSlug || req.body?.slug || "")
      .trim()
      .toLowerCase();
    const productId = String(req.body?.productId || "").trim();

    const query = productId
      ? { _id: productId, status: "active" }
      : { slug, status: "active" };

    if (!productId && !slug) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "productSlug or productId is required.",
      });
    }

    const product = await AffiliateProduct.findOne(query);
    if (!product || !isSafeHttpUrl(product.affiliateUrl)) {
      return sendError(res, {
        status: 404,
        code: "AFFILIATE_NOT_FOUND",
        message: "Active affiliate offer not found.",
      });
    }

    const clickId = `clk_${crypto.randomBytes(10).toString("hex")}`;
    const utmInput = typeof req.body?.utm === "object" && req.body.utm !== null ? req.body.utm : {};

    await AffiliateClick.create({
      clickId,
      productId: product._id,
      productSlug: product.slug,
      campaign: String(req.body?.campaign || product.campaign || "").trim(),
      sourcePage: String(req.body?.sourcePage || "").trim().slice(0, 300),
      referrer: String(req.headers.referer || req.body?.referrer || "").slice(0, 500),
      country: String(req.headers["cf-ipcountry"] || req.body?.country || "")
        .trim()
        .toUpperCase()
        .slice(0, 5),
      deviceType: detectDeviceType(req.headers["user-agent"]),
      utm: {
        source: String(utmInput.source || "").trim(),
        medium: String(utmInput.medium || "").trim(),
        campaign: String(utmInput.campaign || "").trim(),
        term: String(utmInput.term || "").trim(),
        content: String(utmInput.content || "").trim(),
      },
    });

    product.clickCount = Number(product.clickCount || 0) + 1;
    await product.save();

    return sendSuccess(res, {
      status: 201,
      message: "Affiliate click recorded.",
      data: {
        clickId,
        redirectUrl: product.affiliateUrl,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/affiliate/go/:slug — Direct outbound redirect endpoint (302) with click log
router.get("/go/:slug", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const product = await AffiliateProduct.findOne({ slug, status: "active" });

    if (!product || !isSafeHttpUrl(product.affiliateUrl)) {
      return sendError(res, {
        status: 404,
        code: "AFFILIATE_NOT_FOUND",
        message: "Affiliate link not found or inactive.",
      });
    }

    const clickId = `clk_${crypto.randomBytes(10).toString("hex")}`;
    await AffiliateClick.create({
      clickId,
      productId: product._id,
      productSlug: product.slug,
      campaign: String(req.query.campaign || product.campaign || "").trim(),
      sourcePage: String(req.query.from || "").trim().slice(0, 300),
      referrer: String(req.headers.referer || "").slice(0, 500),
      country: String(req.headers["cf-ipcountry"] || "")
        .trim()
        .toUpperCase()
        .slice(0, 5),
      deviceType: detectDeviceType(req.headers["user-agent"]),
      utm: {
        source: String(req.query.utm_source || "").trim(),
        medium: String(req.query.utm_medium || "").trim(),
        campaign: String(req.query.utm_campaign || "").trim(),
        term: String(req.query.utm_term || "").trim(),
        content: String(req.query.utm_content || "").trim(),
      },
    });

    product.clickCount = Number(product.clickCount || 0) + 1;
    await product.save();

    return res.redirect(302, product.affiliateUrl);
  } catch (err) {
    return next(err);
  }
});

// GET /api/affiliate/admin/all — Admin product & click performance list + CSV export
router.get("/admin/all", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 25,
      maxLimit: 200,
    });
    const sort = parseSort(req.query.sort, ["createdAt", "clickCount", "name", "status"]);

    const filter = req.query.status
      ? { status: String(req.query.status).trim() }
      : { status: { $ne: "deleted" } };

    if (req.query.category) {
      filter.categorySlug = String(req.query.category).trim().toLowerCase();
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { slug: { $regex: q, $options: "i" } },
        { merchantName: { $regex: q, $options: "i" } },
      ];
    }

    if (String(req.query.export || "").toLowerCase() === "csv") {
      const rows = await AffiliateProduct.find(filter).sort(sort).limit(5000).lean();
      const csv = toCsv(rows, [
        { key: "slug", label: "Slug" },
        { key: "name", label: "ProductName" },
        { key: "merchantName", label: "Merchant" },
        { key: "networkName", label: "Network" },
        { key: "categorySlug", label: "Category" },
        { key: "status", label: "Status" },
        { key: "clickCount", label: "TotalClicks" },
        { key: "createdAt", label: "CreatedAt" },
      ]);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="affiliate-products-export.csv"'
      );
      return res.status(200).send(csv);
    }

    const [products, total] = await Promise.all([
      AffiliateProduct.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      AffiliateProduct.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Admin affiliate products fetched.",
      data: products,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/affiliate/admin/products — Create affiliate product
router.post("/admin/products", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    const merchantName = String(req.body?.merchantName || "").trim();
    const affiliateUrl = String(req.body?.affiliateUrl || "").trim();

    if (!name || !merchantName || !isSafeHttpUrl(affiliateUrl)) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Valid name, merchantName, and http/https affiliateUrl are required.",
      });
    }

    const slug = toSlug(req.body?.slug || name);
    if (!slug) {
      return sendError(res, {
        status: 400,
        code: "INVALID_SLUG",
        message: "Valid slug could not be generated.",
      });
    }

    const created = await AffiliateProduct.create({
      slug,
      name,
      description: String(req.body?.description || "").trim(),
      imageUrl: String(req.body?.imageUrl || "").trim(),
      merchantName,
      merchantWebsite: String(req.body?.merchantWebsite || "").trim(),
      productUrl: String(req.body?.productUrl || "").trim(),
      affiliateUrl,
      networkName: String(req.body?.networkName || "manual").trim(),
      campaign: String(req.body?.campaign || "").trim(),
      price: req.body?.price !== undefined && req.body?.price !== "" ? Number(req.body.price) : null,
      originalPrice:
        req.body?.originalPrice !== undefined && req.body?.originalPrice !== ""
          ? Number(req.body.originalPrice)
          : null,
      currency: String(req.body?.currency || "USD").trim().toUpperCase(),
      discountLabel: String(req.body?.discountLabel || "").trim(),
      couponCode: String(req.body?.couponCode || "").trim(),
      offerExpiresAt: req.body?.offerExpiresAt ? new Date(req.body.offerExpiresAt) : null,
      categorySlug: String(req.body?.categorySlug || "general").trim().toLowerCase(),
      countries: Array.isArray(req.body?.countries)
        ? req.body.countries.map((c) => String(c).trim().toUpperCase()).filter(Boolean)
        : [],
      lang: String(req.body?.lang || "en").trim().toLowerCase(),
      pros: Array.isArray(req.body?.pros) ? req.body.pros.map(String) : [],
      cons: Array.isArray(req.body?.cons) ? req.body.cons.map(String) : [],
      reviewSummary: String(req.body?.reviewSummary || "").trim(),
      disclosureText: String(req.body?.disclosureText || "").trim(),
      isFeatured: Boolean(req.body?.isFeatured),
      status: ["active", "inactive", "archived"].includes(req.body?.status)
        ? req.body.status
        : "active",
      seo: req.body?.seo || {},
    });

    await logAffiliateAction(req, "AFFILIATE_PRODUCT_CREATED", created._id, {
      slug: created.slug,
      merchantName: created.merchantName,
    });

    return sendSuccess(res, {
      status: 201,
      message: "Affiliate product created.",
      data: created,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/affiliate/admin/products/:id — Update affiliate product
router.put("/admin/products/:id", protect, requireRole(EDITOR_ROLES), async (req, res, next) => {
  try {
    const product = await AffiliateProduct.findById(req.params.id);
    if (!product) {
      return sendError(res, {
        status: 404,
        code: "AFFILIATE_NOT_FOUND",
        message: "Affiliate product not found.",
      });
    }

    if (req.body?.affiliateUrl !== undefined) {
      const nextUrl = String(req.body.affiliateUrl).trim();
      if (!isSafeHttpUrl(nextUrl)) {
        return sendError(res, {
          status: 400,
          code: "INVALID_URL",
          message: "affiliateUrl must be a valid http or https URL.",
        });
      }
      product.affiliateUrl = nextUrl;
    }

    const stringFields = [
      "name",
      "description",
      "imageUrl",
      "merchantName",
      "merchantWebsite",
      "productUrl",
      "networkName",
      "campaign",
      "discountLabel",
      "couponCode",
      "reviewSummary",
      "disclosureText",
    ];
    for (const field of stringFields) {
      if (req.body?.[field] !== undefined) {
        product[field] = String(req.body[field]).trim();
      }
    }

    if (req.body?.categorySlug !== undefined) {
      product.categorySlug = String(req.body.categorySlug).trim().toLowerCase();
    }
    if (req.body?.currency !== undefined) {
      product.currency = String(req.body.currency).trim().toUpperCase();
    }
    if (req.body?.price !== undefined) {
      product.price = req.body.price === "" || req.body.price === null ? null : Number(req.body.price);
    }
    if (req.body?.isFeatured !== undefined) {
      product.isFeatured = Boolean(req.body.isFeatured);
    }
    if (
      req.body?.status &&
      ["active", "inactive", "archived", "deleted"].includes(req.body.status)
    ) {
      product.status = req.body.status;
      product.deletedAt = req.body.status === "deleted" ? new Date() : null;
    }

    await product.save();
    await logAffiliateAction(req, "AFFILIATE_PRODUCT_UPDATED", product._id, {
      slug: product.slug,
      status: product.status,
    });

    return sendSuccess(res, {
      status: 200,
      message: "Affiliate product updated.",
      data: product,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/affiliate/admin/products/:id — Safe soft-delete
router.delete(
  "/admin/products/:id",
  protect,
  requireRole(ADMIN_ONLY_ROLES),
  async (req, res, next) => {
    try {
      const product = await AffiliateProduct.findById(req.params.id);
      if (!product) {
        return sendError(res, {
          status: 404,
          code: "AFFILIATE_NOT_FOUND",
          message: "Affiliate product not found.",
        });
      }

      product.status = "deleted";
      product.deletedAt = new Date();
      await product.save();

      await logAffiliateAction(req, "AFFILIATE_PRODUCT_SOFT_DELETED", product._id, {
        slug: product.slug,
      });

      return sendSuccess(res, {
        status: 200,
        message: "Affiliate product moved to deleted state.",
        data: { id: product._id, status: product.status },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/affiliate/admin/clicks — Real click logs & verified-only conversion stats
router.get("/admin/clicks", protect, requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 30,
      maxLimit: 200,
    });

    const filter = {};
    if (req.query.productSlug) {
      filter.productSlug = String(req.query.productSlug).trim().toLowerCase();
    }
    if (req.query.verifiedOnly === "true") {
      filter["verifiedConversion.isVerified"] = true;
    }

    const [clicks, total, summaryAgg] = await Promise.all([
      AffiliateClick.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("productId", "name slug merchantName")
        .lean(),
      AffiliateClick.countDocuments(filter),
      AffiliateClick.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalClicks: { $sum: 1 },
            verifiedConversions: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$verifiedConversion.isVerified", true] },
                      { $eq: ["$verifiedConversion.conversionStatus", "confirmed"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            confirmedCommission: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$verifiedConversion.isVerified", true] },
                      { $eq: ["$verifiedConversion.conversionStatus", "confirmed"] },
                    ],
                  },
                  { $ifNull: ["$verifiedConversion.commissionAmount", 0] },
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const summary = summaryAgg[0] || {
      totalClicks: 0,
      verifiedConversions: 0,
      confirmedCommission: 0,
    };

    return sendSuccess(res, {
      status: 200,
      message: "Affiliate click logs fetched.",
      data: {
        summary: {
          totalClicks: summary.totalClicks,
          verifiedConversions: summary.verifiedConversions,
          confirmedCommission: summary.confirmedCommission,
          note: "Only verified affiliate network conversions are counted; no estimated revenue is generated.",
        },
        items: clicks,
      },
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;