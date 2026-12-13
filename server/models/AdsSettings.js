import mongoose from "mongoose";

const placementSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    label: { type: String, trim: true, default: "Advertisement" },
    slotCode: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const adsSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: "default", unique: true },
    globalEnabled: { type: Boolean, default: false },
    adsenseClientId: { type: String, trim: true, default: "" },
    placements: {
      homepageTop: { type: placementSchema, default: () => ({}) },
      homepageBottom: { type: placementSchema, default: () => ({}) },
      toolSidebar: { type: placementSchema, default: () => ({}) },
      toolBelowWorkspace: { type: placementSchema, default: () => ({}) },
      blogArticleTop: { type: placementSchema, default: () => ({}) },
      categoryPage: { type: placementSchema, default: () => ({}) },
    },
  },
  { timestamps: true }
);

export default mongoose.models.AdsSettings || mongoose.model("AdsSettings", adsSettingsSchema);