import mongoose from "mongoose";

const localizedTextSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: "" },
    hi: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: localizedTextSchema, required: true },
    desc: { type: localizedTextSchema, default: () => ({}) },
    icon: { type: String, trim: true, default: "Wrench" },
    imageUrl: { type: String, trim: true, default: "" },
    order: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
    seo: {
      metaTitle: { type: localizedTextSchema, default: () => ({}) },
      metaDescription: { type: localizedTextSchema, default: () => ({}) },
      canonicalUrl: { type: String, trim: true, default: "" },
      ogImage: { type: String, trim: true, default: "" },
      noIndex: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

categorySchema.index({ isActive: 1, order: 1 });

export default mongoose.models.Category || mongoose.model("Category", categorySchema);