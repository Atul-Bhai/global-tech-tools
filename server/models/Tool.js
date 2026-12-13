import mongoose from "mongoose";

const localizedTextSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: "" },
    hi: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const localizedListSchema = new mongoose.Schema(
  {
    en: [{ type: String, trim: true }],
    hi: [{ type: String, trim: true }],
  },
  { _id: false }
);

const faqItemSchema = new mongoose.Schema(
  {
    q: { type: localizedTextSchema, required: true },
    a: { type: localizedTextSchema, required: true },
  },
  { _id: false }
);

const toolSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: localizedTextSchema, required: true },
    desc: { type: localizedTextSchema, required: true },
    category: { type: String, required: true, lowercase: true, trim: true, index: true },
    workspaceType: {
      type: String,
      enum: ["text", "developer", "calculator", "image", "pdf", "qr", "seo", "ai", "general"],
      default: "general",
    },
    icon: { type: String, trim: true, default: "Wrench" },
    imageUrl: { type: String, trim: true, default: "" },
    badge: { type: localizedTextSchema, default: () => ({}) },
    isPopular: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isAiTool: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
    howToUse: { type: localizedListSchema, default: () => ({ en: [], hi: [] }) },
    features: { type: localizedListSchema, default: () => ({ en: [], hi: [] }) },
    faqs: [faqItemSchema],
    seo: {
      metaTitle: { type: localizedTextSchema, default: () => ({}) },
      metaDescription: { type: localizedTextSchema, default: () => ({}) },
      canonicalUrl: { type: String, trim: true, default: "" },
      ogImage: { type: String, trim: true, default: "" },
      noIndex: { type: Boolean, default: false },
    },
    usageCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

toolSchema.index({ status: 1, isActive: 1, category: 1 });
toolSchema.index({ "name.en": "text", "name.hi": "text", "desc.en": "text", "desc.hi": "text" });

export default mongoose.models.Tool || mongoose.model("Tool", toolSchema);