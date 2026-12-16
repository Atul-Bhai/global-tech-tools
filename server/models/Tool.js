import mongoose from "mongoose";

const localizedTextSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: "" },
    hi: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const toolSchema = new mongoose.Schema(
  {
    toolId: { type: String, required: true, unique: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    path: { type: String, required: true, trim: true, index: true },
    name: { type: localizedTextSchema, required: true },
    shortDescription: { type: localizedTextSchema, default: () => ({}) },
    description: { type: localizedTextSchema, default: () => ({}) },
    categorySlug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    workspaceType: { type: String, trim: true, default: "general" },
    icon: { type: String, trim: true, default: "Wrench" },
    tags: [{ type: String, trim: true, lowercase: true }],
    isFeatured: { type: Boolean, default: false, index: true },
    isPopular: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    status: {
      type: String,
      enum: ["active", "inactive", "archived", "deleted"],
      default: "active",
      index: true,
    },
    usageCount: { type: Number, default: 0, min: 0 },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 160, default: "" },
      metaDescription: { type: String, trim: true, maxlength: 320, default: "" },
      canonicalUrl: { type: String, trim: true, default: "" },
      ogImage: { type: String, trim: true, default: "" },
      robots: { type: String, trim: true, default: "index, follow" },
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Tool || mongoose.model("Tool", toolSchema);