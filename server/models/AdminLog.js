import mongoose from "mongoose";

const adminLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    adminEmail: { type: String, trim: true, default: "" },
    action: { type: String, required: true, trim: true },
    resourceType: { type: String, trim: true, default: "system" },
    resourceId: { type: String, trim: true, default: "" },
    details: { type: String, trim: true, default: "" },
    ipAddress: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

adminLogSchema.index({ createdAt: -1 });

export default mongoose.models.AdminLog || mongoose.model("AdminLog", adminLogSchema);