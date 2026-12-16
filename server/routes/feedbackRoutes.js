import express from "express";
import Feedback from "../models/Feedback.js";
import Notification from "../models/Notification.js";
import { optionalAuth, protect, requireRole } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
} from "../middleware/errorMiddleware.js";

const router = express.Router();
const STAFF_ROLES = ["support", "editor", "admin", "super_admin"];

// POST /api/feedback — Submit feedback, tool_request, or bug_report (public or logged-in)
router.post("/", optionalAuth, async (req, res, next) => {
  try {
    const type = ["feedback", "tool_request", "bug_report"].includes(req.body?.type)
      ? req.body.type
      : "feedback";
    const title = String(req.body?.title || "").trim();
    const details = String(req.body?.details || req.body?.message || "").trim();
    const toolSlug = String(req.body?.toolSlug || "").trim().toLowerCase();

    if (details.length < 5) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Please provide at least 5 characters of details.",
      });
    }

    const created = await Feedback.create({
      type,
      userId: req.user?._id || null,
      toolSlug,
      title,
      details,
      status: "new",
    });

    await Notification.create({
      category: type === "tool_request" ? "tool_request" : "system",
      title:
        type === "tool_request"
          ? `New tool request: ${title || details.slice(0, 60)}`
          : `New ${type.replace("_", " ")} submitted`,
      body: details.slice(0, 120),
      targetUserId: null,
    });

    return sendSuccess(res, {
      status: 201,
      message: "Submitted successfully. Thank you for helping improve Global Tech Tools!",
      data: { id: created._id, type: created.type, status: created.status },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/feedback/admin — Staff list filtered by type (feedback / tool_request / bug_report) & status
router.get("/admin", protect, requireRole(STAFF_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 25,
      maxLimit: 200,
    });

    const filter = {};
    if (req.query.type) filter.type = String(req.query.type).trim();
    if (req.query.status) filter.status = String(req.query.status).trim();
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { details: { $regex: q, $options: "i" } },
        { toolSlug: { $regex: q, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      Feedback.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", "name email")
        .lean(),
      Feedback.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Feedback & tool requests fetched.",
      data: items,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/feedback/admin/:id — Update status & internal notes
router.patch("/admin/:id", protect, requireRole(STAFF_ROLES), async (req, res, next) => {
  try {
    const item = await Feedback.findById(req.params.id);
    if (!item) {
      return sendError(res, {
        status: 404,
        code: "NOT_FOUND",
        message: "Entry not found.",
      });
    }

    if (
      req.body?.status &&
      ["new", "in_progress", "resolved", "archived"].includes(req.body.status)
    ) {
      item.status = req.body.status;
    }

    if (req.body?.note && String(req.body.note).trim()) {
      item.internalNotes.push({
        note: String(req.body.note).trim(),
        byUserId: req.user._id,
        at: new Date(),
      });
    }

    await item.save();

    return sendSuccess(res, {
      status: 200,
      message: "Entry updated.",
      data: item,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;