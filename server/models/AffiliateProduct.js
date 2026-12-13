import mongoose from "mongoose";

const localizedTextSchema = new mongoose.Schema(
  {
    en: { type: String, trim: true, default: "" },
    hi: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const affiliateProductSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: localizedTextSchema, required: true },
    description: { type: localizedTextSchema, default: () => ({}) },
    merchant: { type: String, required: true, trim: true },
    affiliateUrl: { type: String, required: true, trim: true },
    productImage: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, lowercase: true, default: "software", index: true },
    badge: { type: localizedTextSchema, default: () => ({ en: "Partner Deal", hi: "पार्टनर ऑफ़र" }) },
    ctaLabel: { type: localizedTextSchema, default: () => ({ en: "Visit Website", hi: "वेबसाइट देखें" }) },
    couponCode: { type: String, trim: true, default: "" },
    offerExpiry: { type: Date, default: null },
    isFeatured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    clicksCount: { type: Number, default: 0, min: 0 },
    verifiedConversions: { type: Number, default: 0, min: 0 },
    verifiedCommissionInr: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

affiliateProductSchema.index({ isActive: 1, isFeatured: -1, createdAt: -1 });

export default mongoose.models.AffiliateProduct ||
  mongoose.model("AffiliateProduct", affiliateProductSchema);