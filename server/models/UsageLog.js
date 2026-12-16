import mongoose from "mongoose";

const usageLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    sessionId: { type: String, trim: true, index: true },
    toolId: { type: String, trim: true, index: true },
    toolSlug: { type: String, required: true, trim: true, index: true },
    categorySlug: { type: String, trim: true, index: true },
    lang: { type: String, default: "en", trim: true },
    deviceType: {
      type: String,
      enum: ["desktop", "mobile", "tablet", "unknown"],
      default: "unknown",
    },
    durationMs: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["success", "error"],
      default: "success",
    },
  },
  { timestamps: true }
);

usageLogSchema.index({ createdAt: -1, toolSlug: 1 });
usageLogSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.UsageLog ||
  mongoose.model("UsageLog", usageLogSchema);