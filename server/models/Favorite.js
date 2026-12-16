import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    toolId: { type: String, trim: true, index: true },
    toolSlug: { type: String, required: true, trim: true, index: true },
  },
  { timestamps: true }
);

favoriteSchema.index({ userId: 1, toolSlug: 1 }, { unique: true });

export default mongoose.models.Favorite || mongoose.model("Favorite", favoriteSchema);