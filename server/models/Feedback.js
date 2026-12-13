import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    name: { type: String, trim: true, default: "Visitor" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    type: {
      type: String,
      enum: ["feedback", "tool-request", "bug-report"],
      default: "feedback",
      index: true,
    },
    toolSlug: { type: String, trim: true, lowercase: true, default: "" },
    subject: { type: String, trim: true, default: "" },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: {
      type: String,
      enum: ["new", "read", "resolved"],
      default: "new",
      index: true,
    },
    adminNote: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

feedbackSchema.index({ type: 1, status: 1, createdAt: -1 });

export default mongoose.models.Feedback || mongoose.model("Feedback", feedbackSchema);