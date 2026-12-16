import express from "express";
import Tool from "../models/Tool.js";
import UsageLog from "../models/UsageLog.js";
import ToolEvent from "../models/ToolEvent.js";
import User from "../models/User.js";
import { optionalAuth } from "../middleware/authMiddleware.js";
import { sendSuccess, sendError } from "../middleware/errorMiddleware.js";

const router = express.Router();

function detectDeviceType(userAgent = "") {
  const ua = String(userAgent).toLowerCase();
  if (!ua) return "unknown";
  if (/tablet|ipad/.test(ua)) return "tablet";
  if (/mobile|android|iphone|ipod/.test(ua)) return "mobile";
  return "desktop";
}

// POST /api/tracking/tool-usage — Record genuine tool usage (works with or without login)
router.post("/tool-usage", optionalAuth, async (req, res, next) => {
  try {
    const toolSlug = String(req.body?.toolSlug || "").trim().toLowerCase();
    if (!toolSlug) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "toolSlug is required.",
      });
    }

    const tool = await Tool.findOne({ slug: toolSlug, status: "active" }).lean();
    const deviceType = detectDeviceType(req.headers["user-agent"]);
    const lang = String(req.body?.lang || "en").trim().toLowerCase();
    const durationMs = Math.max(0, Number(req.body?.durationMs) || 0);
    const status = req.body?.status === "error" ? "error" : "success";

    await UsageLog.create({
      userId: req.user?._id || null,
      sessionId: String(req.body?.sessionId || "").trim().slice(0, 120),
      toolId: tool?.toolId || String(req.body?.toolId || "").trim(),
      toolSlug,
      categorySlug: tool?.categorySlug || String(req.body?.categorySlug || "").trim(),
      lang,
      deviceType,
      durationMs,
      status,
    });

    if (tool) {
      await Tool.updateOne({ _id: tool._id }, { $inc: { usageCount: 1 } });
    }

    if (req.user?._id) {
      await User.findByIdAndUpdate(req.user._id, [
        {
          $set: {
            recentToolSlugs: {
              $slice: [
                {
                  $concatArrays: [
                    [toolSlug],
                    {
                      $filter: {
                        input: { $ifNull: ["$recentToolSlugs", []] },
                        as: "item",
                        cond: { $ne: ["$$item", toolSlug] },
                      },
                    },
                  ],
                },
                20,
              ],
            },
          },
        },
      ]);
    }

    return sendSuccess(res, {
      status: 201,
      message: "Tool usage recorded.",
      data: { toolSlug },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/tracking/event — Record page/tool interaction events for real analytics
router.post("/event", optionalAuth, async (req, res, next) => {
  try {
    const eventName = String(req.body?.eventName || "").trim();
    if (!eventName) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "eventName is required.",
      });
    }

    await ToolEvent.create({
      eventName: eventName.slice(0, 80),
      toolSlug: String(req.body?.toolSlug || "").trim().toLowerCase(),
      categorySlug: String(req.body?.categorySlug || "").trim().toLowerCase(),
      userId: req.user?._id || null,
      path: String(req.body?.path || "").trim().slice(0, 300),
      referrer: String(req.headers.referer || req.body?.referrer || "").slice(0, 500),
      lang: String(req.body?.lang || "en").trim().toLowerCase(),
      deviceType: detectDeviceType(req.headers["user-agent"]),
      meta: typeof req.body?.meta === "object" && req.body.meta !== null ? req.body.meta : {},
    });

    return sendSuccess(res, {
      status: 201,
      message: "Event recorded.",
      data: { eventName },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;