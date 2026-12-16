import mongoose from "mongoose";

const adPlacementSchema = new mongoose.Schema(
  {
    slotKey: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    label: { type: String, required: true, trim: true },
    placementArea: {
      type: String,
      enum: [
        "home_banner",
        "home_content",
        "blog_content",
        "blog_sidebar",
        "tool_page",
        "category_page",
        "footer",
      ],
      required: true,
      index: true,
    },
    adUnitId: { type: String, default: "", trim: true },
    format: { type: String, default: "auto", trim: true },
    deviceTargeting: {
      type: String,
      enum: ["all", "desktop", "mobile"],
      default: "all",
    },
    allowedRoutes: { type: [String], default: [] },
    excludedRoutes: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["active", "inactive", "archived"],
      default: "inactive",
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.AdPlacement ||
  mongoose.model("AdPlacement", adPlacementSchema);