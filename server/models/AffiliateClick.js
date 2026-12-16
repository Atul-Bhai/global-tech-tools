import mongoose from "mongoose";

const affiliateClickSchema = new mongoose.Schema(
  {
    clickId: { type: String, required: true, unique: true, trim: true },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AffiliateProduct",
      required: true,
      index: true,
    },
    productSlug: { type: String, trim: true, index: true },
    campaign: { type: String, trim: true, default: "" },
    sourcePage: { type: String, trim: true, default: "" },
    referrer: { type: String, trim: true, maxlength: 500, default: "" },
    country: { type: String, trim: true, uppercase: true, default: "" },
    deviceType: {
      type: String,
      enum: ["desktop", "mobile", "tablet", "unknown"],
      default: "unknown",
    },
    utm: {
      source: { type: String, trim: true, default: "" },
      medium: { type: String, trim: true, default: "" },
      campaign: { type: String, trim: true, default: "" },
      term: { type: String, trim: true, default: "" },
      content: { type: String, trim: true, default: "" },
    },
    verifiedConversion: {
      isVerified: { type: Boolean, default: false },
      networkConversionId: { type: String, trim: true, default: "" },
      orderRef: { type: String, trim: true, default: "" },
      commissionAmount: { type: Number, default: null },
      currency: { type: String, trim: true, uppercase: true, default: "" },
      conversionStatus: {
        type: String,
        enum: ["none", "pending", "confirmed", "reversed", "refunded"],
        default: "none",
      },
      verifiedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.models.AffiliateClick ||
  mongoose.model("AffiliateClick", affiliateClickSchema);