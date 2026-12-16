import mongoose from "mongoose";

const seoRecordSchema = new mongoose.Schema(
  {
    routePath: { type: String, required: true, unique: true, trim: true },
    entityType: {
      type: String,
      enum: ["page", "tool", "category", "blog", "affiliate"],
      default: "page",
      index: true,
    },
    metaTitle: { type: String, trim: true, maxlength: 160, default: "" },
    metaDescription: { type: String, trim: true, maxlength: 320, default: "" },
    canonicalUrl: { type: String, trim: true, default: "" },
    ogImage: { type: String, trim: true, default: "" },
    robots: { type: String, trim: true, default: "index, follow" },
    structuredData: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.SEORecord ||
  mongoose.model("SEORecord", seoRecordSchema);