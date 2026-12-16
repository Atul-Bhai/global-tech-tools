import mongoose from "mongoose";

const redirectSchema = new mongoose.Schema(
  {
    fromPath: { type: String, required: true, unique: true, trim: true },
    toUrl: { type: String, required: true, trim: true },
    statusCode: { type: Number, enum: [301, 302], default: 301 },
    isActive: { type: Boolean, default: true, index: true },
    hitsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Redirect ||
  mongoose.model("Redirect", redirectSchema);