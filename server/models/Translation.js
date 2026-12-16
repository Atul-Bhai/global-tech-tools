import mongoose from "mongoose";

const translationSchema = new mongoose.Schema(
  {
    langCode: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    key: { type: String, required: true, trim: true, index: true },
    namespace: { type: String, default: "common", trim: true, index: true },
    value: { type: String, required: true },
    pluralForms: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

translationSchema.index({ langCode: 1, key: 1 }, { unique: true });

export default mongoose.models.Translation ||
  mongoose.model("Translation", translationSchema);