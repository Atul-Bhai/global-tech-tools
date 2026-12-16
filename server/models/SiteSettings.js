import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    siteName: { type: String, default: "Global Tech Tools", trim: true },
    tagline: {
      type: String,
      default: "Explore • Learn • Create • Grow",
      trim: true,
    },
    contactEmail: { type: String, default: "", trim: true },
    defaultLang: { type: String, default: "en", trim: true },
    defaultTheme: {
      type: String,
      enum: ["light", "dark", "system"],
      default: "system",
    },
    maintenanceMode: { type: Boolean, default: false },
    affiliateDisclosure: { type: String, default: "", trim: true },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);