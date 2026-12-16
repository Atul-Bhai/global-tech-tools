import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["feedback", "tool_request", "bug_report"],
      default: "feedback",
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    toolSlug: { type: String, trim: true, default: "" },
    title: { type: String, trim: true, maxlength: 200, default: "" },
    details: { type: String, required: true, maxlength: 4000 },
    status: {
      type: String,
      enum: ["new", "in_progress", "resolved", "archived"],
      default: "new",
      index: true,
    },
    internalNotes: [
      {
        note: { type: String, trim: true, maxlength: 1000 },
        byUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Feedback ||
  mongoose.model("Feedback", feedbackSchema);