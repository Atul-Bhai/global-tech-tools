const mongoose = require("mongoose");

const toolEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ["tool_open", "tool_run", "affiliate_click"],
      required: true,
      index: true,
    },
    toolId: { type: String, default: "", trim: true, index: true },
    partnerId: { type: String, default: "", trim: true, index: true },
    targetUrl: { type: String, default: "", trim: true },
    lang: { type: String, enum: ["en", "hi"], default: "en" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ToolEvent", toolEventSchema);