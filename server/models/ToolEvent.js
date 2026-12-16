import mongoose from "mongoose";

const toolEventSchema = new mongoose.Schema(
  {
    eventName: { type: String, required: true, trim: true, index: true },
    toolSlug: { type: String, trim: true, index: true },
    categorySlug: { type: String, trim: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    path: { type: String, trim: true },
    referrer: { type: String, trim: true, maxlength: 500 },
    lang: { type: String, default: "en", trim: true },
    deviceType: {
      type: String,
      enum: ["desktop", "mobile", "tablet", "unknown"],
      default: "unknown",
    },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

toolEventSchema.index({ createdAt: -1, eventName: 1 });

export default mongoose.models.ToolEvent ||
  mongoose.model("ToolEvent", toolEventSchema);