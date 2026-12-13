import mongoose from "mongoose";

const usageLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    toolSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    category: {
      type: String,
      trim: true,
      lowercase: true,
      default: "general",
      index: true,
    },
    action: {
      type: String,
      trim: true,
      default: "run",
    },
    lang: {
      type: String,
      enum: ["en", "hi"],
      default: "en",
    },
    deviceType: {
      type: String,
      enum: ["mobile", "tablet", "desktop", "unknown"],
      default: "unknown",
    },
    referrerSource: {
      type: String,
      trim: true,
      default: "direct",
    },
  },
  { timestamps: true }
);

usageLogSchema.index({ createdAt: -1 });
usageLogSchema.index({ toolSlug: 1, createdAt: -1 });

export default mongoose.models.UsageLog || mongoose.model("UsageLog", usageLogSchema);