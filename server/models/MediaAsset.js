import mongoose from "mongoose";

const mediaAssetSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    assetType: {
      type: String,
      enum: [
        "logo",
        "favicon",
        "tool_icon",
        "category_icon",
        "tool_illustration",
        "blog_image",
        "affiliate_image",
        "banner",
        "dashboard_graphic",
        "other",
      ],
      default: "other",
      index: true,
    },
    altText: { type: String, trim: true, default: "" },
    mimeType: { type: String, trim: true, default: "" },
    sizeBytes: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["active", "archived", "deleted"],
      default: "active",
      index: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.MediaAsset ||
  mongoose.model("MediaAsset", mediaAssetSchema);