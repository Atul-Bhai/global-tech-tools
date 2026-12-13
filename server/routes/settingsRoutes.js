import express from "express";
import SiteSettings from "../models/SiteSettings.js";
import AdsSettings from "../models/AdsSettings.js";
import Redirect from "../models/Redirect.js";
import AdminLog from "../models/AdminLog.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/settings/public — Public site + ad slot settings
router.get("/public", async (req, res, next) => {
  try {
    const [site, ads, redirects] = await Promise.all([
      SiteSettings.findOne({ singletonKey: "default" }).lean(),
      AdsSettings.findOne({ singletonKey: "default" }).lean(),
      Redirect.find({ isActive: true }).select("fromPath toPath statusCode -_id").lean(),
    ]);

    return res.json({
      success: true,
      site: site || {
        siteName: "Global Tech Tools",
        defaultLanguage: "en",
        enabledLanguages: ["en", "hi"],
        defaultTheme: "light",
        maintenanceMode: false,
        allowRegistration: true,
        cookieConsentEnabled: true,
      },
      ads: ads || {
        globalEnabled: false,
        adsenseClientId: "",
        placements: {},
      },
      redirects,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/settings/site — Admin update site & SEO settings
router.put(
  "/site",
  protect,
  authorizeRoles("super_admin", "admin"),
  async (req, res, next) => {
    try {
      const updated = await SiteSettings.findOneAndUpdate(
        { singletonKey: "default" },
        { $set: { ...req.body, singletonKey: "default" } },
        { upsert: true, new: true, runValidators: true }
      );

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "UPDATE_SITE_SETTINGS",
        resourceType: "settings",
        resourceId: "site",
      });

      return res.json({ success: true, site: updated });
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/settings/ads — Admin update AdSense / ad placement settings
router.put(
  "/ads",
  protect,
  authorizeRoles("super_admin", "admin"),
  async (req, res, next) => {
    try {
      const updated = await AdsSettings.findOneAndUpdate(
        { singletonKey: "default" },
        { $set: { ...req.body, singletonKey: "default" } },
        { upsert: true, new: true, runValidators: true }
      );

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "UPDATE_ADS_SETTINGS",
        resourceType: "settings",
        resourceId: "ads",
      });

      return res.json({ success: true, ads: updated });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;