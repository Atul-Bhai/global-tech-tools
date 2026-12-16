import express from "express";
import MediaAsset from "../models/MediaAsset.js";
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

const VALID_ASSET_TYPES = [
  "logo",
  "favicon",
  "tool_icon",
  "category_icon",
  "tool_illustration",
  "blog_image",
  "affiliate_image",
  "banner",
  "dashboard_graphic",
  "other",
];

function isSafeMediaUrl(raw = "") {
  const value = String(raw || "").trim();
  if (value.startsWith("/")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function logMediaAction(req, action, targetId, meta = {}) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType: "MediaAsset",
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("Media AdminLog error:", err?.message || err);
  }
}

router.use(protect, requireRole(EDITOR_ROLES));

// GET /api/media — List media library assets with assetType & search filter
router.get("/", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 30,
      maxLimit: 150,
    });

    const filter = req.query.status
      ? { status: String(req.query.status).trim() }
      : { status: "active" };

    if (req.query.assetType && VALID_ASSET_TYPES.includes(req.query.assetType)) {
      filter.assetType = req.query.assetType;
    }

    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { altText: { $regex: q, $options: "i" } },
      ];
    }

    const [assets, total] = await Promise.all([
      MediaAsset.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("uploadedBy", "name email")
        .lean(),
      MediaAsset.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Media assets fetched.",
      data: assets,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/media — Register a media asset URL & metadata in the Media Library
router.post("/", async (req, res, next) => {
  try {
    const title = String(req.body?.title || "").trim();
    const url = String(req.body?.url || "").trim();

    if (!title || !isSafeMediaUrl(url)) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Valid title and http/https or root-relative URL are required.",
      });
    }

    const assetType = VALID_ASSET_TYPES.includes(req.body?.assetType)
      ? req.body.assetType
      : "other";

    const asset = await MediaAsset.create({
      title,
      url,
      assetType,
      altText: String(req.body?.altText || "").trim(),
      mimeType: String(req.body?.mimeType || "").trim(),
      sizeBytes: Math.max(0, Number(req.body?.sizeBytes) || 0),
      status: "active",
      uploadedBy: req.user._id,
    });

    await logMediaAction(req, "MEDIA_ASSET_CREATED", asset._id, {
      title: asset.title,
      assetType: asset.assetType,
    });

    return sendSuccess(res, {
      status: 201,
      message: "Media asset saved.",
      data: asset,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/media/:id — Update asset title, altText, type, or archive status
router.patch("/:id", async (req, res, next) => {
  try {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) {
      return sendError(res, {
        status: 404,
        code: "MEDIA_NOT_FOUND",
        message: "Media asset not found.",
      });
    }

    if (req.body?.title !== undefined) asset.title = String(req.body.title).trim();
    if (req.body?.altText !== undefined) asset.altText = String(req.body.altText).trim();
    if (req.body?.assetType && VALID_ASSET_TYPES.includes(req.body.assetType)) {
      asset.assetType = req.body.assetType;
    }
    if (
      req.body?.status &&
      ["active", "archived", "deleted"].includes(req.body.status)
    ) {
      asset.status = req.body.status;
    }

    await asset.save();
    await logMediaAction(req, "MEDIA_ASSET_UPDATED", asset._id, {
      title: asset.title,
      status: asset.status,
    });

    return sendSuccess(res, {
      status: 200,
      message: "Media asset updated.",
      data: asset,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/media/:id — Safe soft-delete
router.delete("/:id", async (req, res, next) => {
  try {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) {
      return sendError(res, {
        status: 404,
        code: "MEDIA_NOT_FOUND",
        message: "Media asset not found.",
      });
    }

    asset.status = "deleted";
    await asset.save();
    await logMediaAction(req, "MEDIA_ASSET_SOFT_DELETED", asset._id, {
      title: asset.title,
    });

    return sendSuccess(res, {
      status: 200,
      message: "Media asset moved to deleted state.",
      data: { id: asset._id, status: asset.status },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;