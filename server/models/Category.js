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
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: localizedTextSchema, required: true },
    description: { type: localizedTextSchema, default: () => ({}) },
    icon: { type: String, trim: true, default: "Layers" },
    sortOrder: { type: Number, default: 0, index: true },
    status: {
      type: String,
      enum: ["active", "inactive", "archived", "deleted"],
      default: "active",
      index: true,
    },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 160, default: "" },
      metaDescription: { type: String, trim: true, maxlength: 320, default: "" },
      canonicalPath: { type: String, trim: true, default: "" },
      ogImage: { type: String, trim: true, default: "" },
      noIndex: { type: Boolean, default: false },
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Category ||
  mongoose.model("Category", categorySchema);