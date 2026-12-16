import mongoose from "mongoose";

const languageSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    locale: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    nativeName: { type: String, required: true, trim: true },
    direction: { type: String, enum: ["ltr", "rtl"], default: "ltr" },
    fallbackCode: { type: String, default: "en", trim: true },
    isDefault: { type: Boolean, default: false, index: true },
    isEnabled: { type: Boolean, default: true, index: true },
    completenessPercent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

export default mongoose.models.Language ||
  mongoose.model("Language", languageSchema);