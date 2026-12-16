import mongoose from "mongoose";

const incomeEntrySchema = new mongoose.Schema(
  {
    source: {
      type: String,
      enum: ["affiliate", "adsense", "other"],
      required: true,
      index: true,
    },
    partnerOrProgram: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      trim: true,
      uppercase: true,
    },
    periodStart: {
      type: Date,
      required: true,
    },
    periodEnd: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.IncomeEntry ||
  mongoose.model("IncomeEntry", incomeEntrySchema);