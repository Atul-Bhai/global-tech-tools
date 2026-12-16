import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: [
        "user",
        "message",
        "tool_request",
        "integration",
        "security",
        "system",
      ],
      default: "system",
      index: true,
    },
    title: { type: String, required: true, trim: true },
    body: { type: String, trim: true, default: "" },
    isRead: { type: Boolean, default: false, index: true },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);