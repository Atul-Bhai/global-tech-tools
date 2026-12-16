import express from "express";
import { AdsSettings, AdPlacement } from "../models/AdsSettings.js";
import AdminLog from "../models/AdminLog.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import { sendSuccess, sendError } from "../middleware/errorMiddleware.js";

const router = express.Router();
const ADMIN_ONLY_ROLES = ["admin", "super_admin"];

const VALID_AREAS = [
  "home_banner",
  "home_content",
  "blog_content",
  "blog_sidebar",
  "tool_page",
  "category_page",
  "footer",
];

async function logAdsAction(req, action, targetId, meta = {}) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType: "Ads",
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("Ads AdminLog error:", err?.message || err);
  }
}

async function getOrCreateAdsSettings() {
  let settings = await AdsSettings.findOne({ key: "default" });
  if (!settings) {
    settings = await AdsSettings.create({
      key: "default",
      adsEnabled: false,
      reportingConnected: false,
      reportingNote: "Reporting integration not connected.",
      excludedRoutes: ["/admin", "/login", "/dashboard"],
    });
  }
  return settings;
}

// GET /api/ads/config — Public frontend ad config & active placements for current route
router.get("/config", async (req, res, next) => {
  try {
    const routePath = String(req.query.route || "/").trim();
    const settings = await getOrCreateAdsSettings();

    const globalExcluded = Array.isArray(settings.excludedRoutes)
      ? settings.excludedRoutes
      : [];
    const isRouteExcluded = globalExcluded.some(
      (prefix) => prefix && routePath.startsWith(prefix)
    );

    if (!settings.adsEnabled || !settings.adsensePublisherId || isRouteExcluded) {
      return sendSuccess(res, {
        status: 200,
        message: "Ads disabled or excluded for this route.",
        data: {
          adsEnabled: false,
          consentRequired: Boolean(settings.consentRequired),
          placements: [],
        },
      });
    }

    const activePlacements = await AdPlacement.find({ status: "active" }).lean();

    const eligiblePlacements = activePlacements.filter((slot) => {
      const excluded = Array.isArray(slot.excludedRoutes) ? slot.excludedRoutes : [];
      if (excluded.some((p) => p && routePath.startsWith(p))) return false;

      const allowed = Array.isArray(slot.allowedRoutes) ? slot.allowedRoutes : [];
      if (allowed.length > 0 && !allowed.some((p) => p && routePath.startsWith(p))) {
        return false;
      }
      return true;
    });

    return sendSuccess(res, {
      status: 200,
      message: "Active ad configuration fetched.",
      data: {
        adsEnabled: true,
        adsensePublisherId: settings.adsensePublisherId,
        adsenseScriptUrl: settings.adsenseScriptUrl || "",
        consentRequired: Boolean(settings.consentRequired),
        placements: eligiblePlacements.map((p) => ({
          slotKey: p.slotKey,
          placementArea: p.placementArea,
          adUnitId: p.adUnitId,
          format: p.format,
          deviceTargeting: p.deviceTargeting,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/ads/ads.txt — Serve configured ads.txt plain text
router.get("/ads.txt", async (req, res, next) => {
  try {
    const settings = await getOrCreateAdsSettings();
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.status(200).send(settings.adsTxtContent || "");
  } catch (err) {
    return next(err);
  }
});

// GET /api/ads/admin — Admin AdSense settings, placements, and honest reporting status
router.get("/admin", protect, requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const [settings, placements] = await Promise.all([
      getOrCreateAdsSettings(),
      AdPlacement.find({}).sort({ placementArea: 1, createdAt: 1 }).lean(),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Admin AdSense configuration fetched.",
      data: {
        settings,
        placements,
        reporting: {
          connected: Boolean(settings.reportingConnected),
          statusMessage: settings.reportingConnected
            ? "AdSense reporting connected."
            : "Reporting integration not connected.",
          impressions: null,
          clicks: null,
          estimatedEarnings: null,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/ads/admin/settings — Update AdSense Publisher ID, script URL, ads.txt & global toggle
router.put(
  "/admin/settings",
  protect,
  requireRole(ADMIN_ONLY_ROLES),
  async (req, res, next) => {
    try {
      const settings = await getOrCreateAdsSettings();

      if (req.body?.adsEnabled !== undefined) {
        settings.adsEnabled = Boolean(req.body.adsEnabled);
      }
      if (req.body?.adsensePublisherId !== undefined) {
        const pubId = String(req.body.adsensePublisherId).trim();
        if (pubId && !/^ca-pub-\d{10,20}$/.test(pubId)) {
          return sendError(res, {
            status: 400,
            code: "INVALID_PUBLISHER_ID",
            message: "Publisher ID must match format ca-pub-XXXXXXXXXXXXXXXX.",
          });
        }
        settings.adsensePublisherId = pubId;
      }
      if (req.body?.adsenseScriptUrl !== undefined) {
        settings.adsenseScriptUrl = String(req.body.adsenseScriptUrl).trim();
      }
      if (req.body?.adsTxtContent !== undefined) {
        settings.adsTxtContent = String(req.body.adsTxtContent);
      }
      if (req.body?.consentRequired !== undefined) {
        settings.consentRequired = Boolean(req.body.consentRequired);
      }
      if (Array.isArray(req.body?.excludedRoutes)) {
        settings.excludedRoutes = req.body.excludedRoutes
          .map((r) => String(r).trim())
          .filter(Boolean);
      }

      await settings.save();
      await logAdsAction(req, "ADS_SETTINGS_UPDATED", settings._id, {
        adsEnabled: settings.adsEnabled,
        hasPublisherId: Boolean(settings.adsensePublisherId),
      });

      return sendSuccess(res, {
        status: 200,
        message: "AdSense settings updated.",
        data: settings,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// POST /api/ads/admin/placements — Create or upsert an ad slot placement
router.post(
  "/admin/placements",
  protect,
  requireRole(ADMIN_ONLY_ROLES),
  async (req, res, next) => {
    try {
      const slotKey = String(req.body?.slotKey || "").trim().toLowerCase();
      const label = String(req.body?.label || "").trim();
      const placementArea = String(req.body?.placementArea || "").trim();

      if (!slotKey || !label || !VALID_AREAS.includes(placementArea)) {
        return sendError(res, {
          status: 400,
          code: "VALIDATION_ERROR",
          message: "slotKey, label, and a valid placementArea are required.",
        });
      }

      const placement = await AdPlacement.findOneAndUpdate(
        { slotKey },
        {
          slotKey,
          label,
          placementArea,
          adUnitId: String(req.body?.adUnitId || "").trim(),
          format: String(req.body?.format || "auto").trim(),
          deviceTargeting: ["all", "desktop", "mobile"].includes(req.body?.deviceTargeting)
            ? req.body.deviceTargeting
            : "all",
          allowedRoutes: Array.isArray(req.body?.allowedRoutes)
            ? req.body.allowedRoutes.map((r) => String(r).trim()).filter(Boolean)
            : [],
          excludedRoutes: Array.isArray(req.body?.excludedRoutes)
            ? req.body.excludedRoutes.map((r) => String(r).trim()).filter(Boolean)
            : [],
          status: ["active", "inactive", "archived"].includes(req.body?.status)
            ? req.body.status
            : "inactive",
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      await logAdsAction(req, "AD_PLACEMENT_SAVED", placement._id, {
        slotKey: placement.slotKey,
        status: placement.status,
      });

      return sendSuccess(res, {
        status: 201,
        message: "Ad placement saved.",
        data: placement,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// PATCH /api/ads/admin/placements/:id — Toggle or edit ad placement
router.patch(
  "/admin/placements/:id",
  protect,
  requireRole(ADMIN_ONLY_ROLES),
  async (req, res, next) => {
    try {
      const placement = await AdPlacement.findById(req.params.id);
      if (!placement) {
        return sendError(res, {
          status: 404,
          code: "PLACEMENT_NOT_FOUND",
          message: "Ad placement not found.",
        });
      }

      if (req.body?.label !== undefined) placement.label = String(req.body.label).trim();
      if (req.body?.adUnitId !== undefined) placement.adUnitId = String(req.body.adUnitId).trim();
      if (req.body?.format !== undefined) placement.format = String(req.body.format).trim();
      if (
        req.body?.deviceTargeting &&
        ["all", "desktop", "mobile"].includes(req.body.deviceTargeting)
      ) {
        placement.deviceTargeting = req.body.deviceTargeting;
      }
      if (
        req.body?.status &&
        ["active", "inactive", "archived"].includes(req.body.status)
      ) {
        placement.status = req.body.status;
      }
      if (Array.isArray(req.body?.excludedRoutes)) {
        placement.excludedRoutes = req.body.excludedRoutes
          .map((r) => String(r).trim())
          .filter(Boolean);
      }

      await placement.save();
      await logAdsAction(req, "AD_PLACEMENT_UPDATED", placement._id, {
        slotKey: placement.slotKey,
        status: placement.status,
      });

      return sendSuccess(res, {
        status: 200,
        message: "Ad placement updated.",
        data: placement,
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;