const express = require("express");
const jwt = require("jsonwebtoken");
const ToolEvent = require("../models/ToolEvent");
const NewsletterSubscriber = require("../models/NewsletterSubscriber");

const router = express.Router();

function optionalUserId(req) {
  try {
    const auth = req.headers.authorization || "";
    if (!auth.startsWith("Bearer ")) return null;
    const decoded = jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET);
    return decoded.id || null;
  } catch {
    return null;
  }
}

// POST /api/track/tool
router.post("/tool", async (req, res, next) => {
  try {
    const { eventType, toolId, lang } = req.body || {};
    if (!["tool_open", "tool_run"].includes(eventType) || !toolId) {
      return res.status(400).json({
        success: false,
        message: "Valid eventType (tool_open | tool_run) and toolId are required.",
      });
    }

    await ToolEvent.create({
      eventType,
      toolId: String(toolId).trim(),
      lang: lang === "hi" ? "hi" : "en",
      userId: optionalUserId(req),
    });

    return res.status(201).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// POST /api/track/affiliate
router.post("/affiliate", async (req, res, next) => {
  try {
    const { partnerId, toolId, targetUrl, lang } = req.body || {};
    if (!partnerId) {
      return res.status(400).json({ success: false, message: "partnerId is required." });
    }

    await ToolEvent.create({
      eventType: "affiliate_click",
      partnerId: String(partnerId).trim(),
      toolId: String(toolId || "").trim(),
      targetUrl: String(targetUrl || "").trim(),
      lang: lang === "hi" ? "hi" : "en",
      userId: optionalUserId(req),
    });

    return res.status(201).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// GET /api/track/popular-tools
router.get("/popular-tools", async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const stats = await ToolEvent.aggregate([
      { $match: { eventType: { $in: ["tool_open", "tool_run"] }, toolId: { $ne: "" } } },
      { $group: { _id: "$toolId", eventsCount: { $sum: 1 } } },
      { $sort: { eventsCount: -1 } },
      { $limit: limit },
    ]);

    return res.status(200).json({
      success: true,
      popularTools: stats.map((item) => ({ toolId: item._id, eventsCount: item.eventsCount })),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/track/newsletter
router.post("/newsletter", async (req, res, next) => {
  try {
    const { email, lang } = req.body || {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ success: false, message: "Valid email is required." });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    await NewsletterSubscriber.findOneAndUpdate(
      { email: cleanEmail },
      { $set: { active: true, lang: lang === "hi" ? "hi" : "en" } },
      { upsert: true, new: true }
    );

    return res.status(201).json({ success: true, message: "Subscribed to newsletter." });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;