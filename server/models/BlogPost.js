import mongoose from "mongoose";

const localizedTextSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: "" },
    hi: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const blogPostSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: localizedTextSchema, required: true },
    excerpt: { type: localizedTextSchema, default: () => ({}) },
    content: { type: localizedTextSchema, required: true },
    featuredImage: { type: String, trim: true, default: "" },
    author: { type: String, trim: true, default: "Global Tech Tools Editorial" },
    category: { type: localizedTextSchema, default: () => ({ en: "Guides", hi: "गाइड" }) },
    categorySlug: { type: String, trim: true, lowercase: true, default: "guides", index: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    status: {
      type: String,
      enum: ["published", "draft", "scheduled"],
      default: "published",
      index: true,
    },
    publishedAt: { type: Date, default: Date.now, index: true },
    readTime: { type: localizedTextSchema, default: () => ({ en: "4 min read", hi: "4 मिनट" }) },
    seo: {
      metaTitle: { type: localizedTextSchema, default: () => ({}) },
      metaDescription: { type: localizedTextSchema, default: () => ({}) },
      canonicalUrl: { type: String, trim: true, default: "" },
      ogImage: { type: String, trim: true, default: "" },
      noIndex: { type: Boolean, default: false },
    },
    viewsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

blogPostSchema.index({ status: 1, publishedAt: -1 });
blogPostSchema.index({ "title.en": "text", "title.hi": "text", "excerpt.en": "text", "excerpt.hi": "text" });

export default mongoose.models.BlogPost || mongoose.model("BlogPost", blogPostSchema);