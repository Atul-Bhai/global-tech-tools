import mongoose from "mongoose";

const blogPostSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 220 },
    excerpt: { type: String, trim: true, maxlength: 500, default: "" },
    content: { type: String, required: true },
    lang: { type: String, default: "en", trim: true, index: true },
    translationGroupId: { type: String, trim: true, index: true },
    categorySlug: { type: String, trim: true, lowercase: true, index: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    coverImage: { type: String, trim: true, default: "" },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived", "deleted"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date, default: null },
    scheduledFor: { type: Date, default: null },
    viewsCount: { type: Number, default: 0, min: 0 },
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

export default mongoose.models.BlogPost ||
  mongoose.model("BlogPost", blogPostSchema);