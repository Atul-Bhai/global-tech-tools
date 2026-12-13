import mongoose from "mongoose";

const affiliateClickSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AffiliateProduct",
      default: null,
      index: true,
    },
    productSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    sourcePage: {
      type: String,
      trim: true,
      default: "/",
    },
    referrer: {
      type: String,
      trim: true,
      default: "",
    },
    deviceType: {
      type: String,
      enum: ["mobile", "tablet", "desktop", "unknown"],
      default: "unknown",
    },
  },
  { timestamps: true }
);

affiliateClickSchema.index({ productSlug: 1, createdAt: -1 });

export default mongoose.models.AffiliateClick ||
  mongoose.model("AffiliateClick", affiliateClickSchema);