const mongoose = require("mongoose");

const usageHistorySchema = new mongoose.Schema(
  {
    toolId: { type: String, required: true, trim: true },
    toolName: { type: String, default: "", trim: true },
    usedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"],
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifyTokenHash: { type: String, default: null },
    emailVerifyExpires: { type: Date, default: null },
    resetPasswordTokenHash: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
    preferences: {
      lang: { type: String, enum: ["en", "hi"], default: "en" },
      theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
      newsletterOptIn: { type: Boolean, default: false },
    },
    savedTools: [{ type: String, trim: true }],
    usageHistory: { type: [usageHistorySchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);