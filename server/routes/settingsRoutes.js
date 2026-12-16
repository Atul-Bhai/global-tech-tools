import express from "express";
import SiteSettings from "../models/SiteSettings.js";
import AdminLog from "../models/AdminLog.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import { sendSuccess } from "../middleware/errorMiddleware.js";

const router = express.Router();
const ADMIN_ONLY_ROLES = ["admin", "super_admin"];

async function getOrCreateGlobalSettings() {
  let settings = await SiteSettings.findOne({ key: "global" });
  if (!settings) {
    settings = await SiteSettings.create({
      key: "global",
      siteName: "Global Tech Tools",
      tagline: "Explore • Learn • Create • Grow",
      defaultLang: "en",
      defaultTheme: "system",
      maintenanceMode: false,
    });
  }
  return settings;
}

// GET /api/settings/public — Public branding, default language/theme & maintenance flag
router.get("/public", async (req, res, next) => {
  try {
    const s = await getOrCreateGlobalSettings();
    return sendSuccess(res, {
      status: 200,
      message: "Public settings fetched.",
      data: {
        siteName: s.siteName,
        tagline: s.tagline,
        contactEmail: s.contactEmail,
        defaultLang: s.defaultLang,
        defaultTheme: s.defaultTheme,
        maintenanceMode: Boolean(s.maintenanceMode),
        affiliateDisclosure: s.affiliateDisclosure,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/settings/admin — Full settings + real integration readiness status
router.get("/admin", protect, requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const settings = await getOrCreateGlobalSettings();
    return sendSuccess(res, {
      status: 200,
      message: "Admin settings fetched.",
      data: {
        settings,
        integrations: {
          databaseConnected: true,
          jwtConfigured: Boolean(process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET),
          smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
          adsenseReportingConnected: false,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/settings/admin — Update global site settings
router.put("/admin", protect, requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const settings = await getOrCreateGlobalSettings();

    if (req.body?.siteName !== undefined) settings.siteName = String(req.body.siteName).trim();
    if (req.body?.tagline !== undefined) settings.tagline = String(req.body.tagline).trim();
    if (req.body?.contactEmail !== undefined) {
      settings.contactEmail = String(req.body.contactEmail).trim().toLowerCase();
    }
    if (req.body?.defaultLang !== undefined) {
      settings.defaultLang = String(req.body.defaultLang).trim().toLowerCase();
    }
    if (
      req.body?.defaultTheme &&
      ["light", "dark", "system"].includes(req.body.defaultTheme)
    ) {
      settings.defaultTheme = req.body.defaultTheme;
    }
    if (req.body?.maintenanceMode !== undefined) {
      settings.maintenanceMode = Boolean(req.body.maintenanceMode);
    }
    if (req.body?.affiliateDisclosure !== undefined) {
      settings.affiliateDisclosure = String(req.body.affiliateDisclosure).trim();
    }

    settings.updatedBy = req.user._id;
    await settings.save();

    await AdminLog.create({
      adminId: req.user._id,
      action: "SITE_SETTINGS_UPDATED",
      targetType: "SiteSettings",
      targetId: String(settings._id),
      meta: { maintenanceMode: settings.maintenanceMode, defaultLang: settings.defaultLang },
    }).catch(() => {});

    return sendSuccess(res, {
      status: 200,
      message: "Site settings updated.",
      data: settings,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;