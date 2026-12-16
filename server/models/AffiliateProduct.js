import mongoose from "mongoose";

const affiliateProductSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, default: "" },
    imageUrl: { type: String, trim: true, default: "" },
    merchantName: { type: String, required: true, trim: true },
    merchantWebsite: { type: String, trim: true, default: "" },
    productUrl: { type: String, trim: true, default: "" },
    affiliateUrl: { type: String, required: true, trim: true },
    networkName: { type: String, trim: true, default: "manual" },
    campaign: { type: String, trim: true, default: "" },
    price: { type: Number, min: 0, default: null },
    originalPrice: { type: Number, min: 0, default: null },
    currency: { type: String, trim: true, uppercase: true, default: "USD" },
    discountLabel: { type: String, trim: true, default: "" },
    couponCode: { type: String, trim: true, default: "" },
    offerExpiresAt: { type: Date, default: null },
    categorySlug: { type: String, trim: true, lowercase: true, index: true },
    countries: [{ type: String, trim: true, uppercase: true }],
    lang: { type: String, default: "en", trim: true },
    pros: [{ type: String, trim: true }],
    cons: [{ type: String, trim: true }],
    reviewSummary: { type: String, trim: true, default: "" },
    disclosureText: { type: String, trim: true, default: "" },
    isFeatured: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ["active", "inactive", "archived", "deleted"],
      default: "active",
      index: true,
    },
    clickCount: { type: Number, default: 0, min: 0 },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 160, default: "" },
      metaDescription: { type: String, trim: true, maxlength: 320, default: "" },
      canonicalUrl: { type: String, trim: true, default: "" },
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.AffiliateProduct ||
  mongoose.model("AffiliateProduct", affiliateProductSchema);