import mongoose from "mongoose";

const adsSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    adsEnabled: { type: Boolean, default: false },
    adsensePublisherId: { type: String, trim: true, default: "" },
    adsenseScriptUrl: { type: String, trim: true, default: "" },
    adsTxtContent: { type: String, default: "" },
    consentRequired: { type: Boolean, default: true },
    reportingConnected: { type: Boolean, default: false },
    reportingNote: {
      type: String,
      trim: true,
      default: "Reporting integration not connected.",
    },
    excludedRoutes: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

export const AdsSettings =
  mongoose.models.AdsSettings || mongoose.model("AdsSettings", adsSettingsSchema);

const adPlacementSchema = new mongoose.Schema(
  {
    slotKey: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    placementArea: {
      type: String,
      enum: [
        "home_banner",
        "home_content",
        "blog_content",
        "blog_sidebar",
        "tool_page",
        "category_page",
        "footer",
      ],
      required: true,
      index: true,
    },
    adUnitId: { type: String, trim: true, default: "" },
    format: { type: String, trim: true, default: "auto" },
    deviceTargeting: {
      type: String,
      enum: ["all", "desktop", "mobile"],
      default: "all",
    },
    allowedRoutes: [{ type: String, trim: true }],
    excludedRoutes: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ["active", "inactive", "archived"],
      default: "inactive",
      index: true,
    },
  },
  { timestamps: true }
);

export const AdPlacement =
  mongoose.models.AdPlacement || mongoose.model("AdPlacement", adPlacementSchema);