import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    itemType: {
      type: String,
      enum: ["tool", "article", "affiliate"],
      default: "tool",
      index: true,
    },
    itemId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
  },
  { timestamps: true }
);

favoriteSchema.index({ userId: 1, itemType: 1, itemId: 1 }, { unique: true });

export default mongoose.models.Favorite || mongoose.model("Favorite", favoriteSchema);