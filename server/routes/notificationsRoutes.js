import express from "express";
import Notification from "../models/Notification.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
} from "../middleware/errorMiddleware.js";

const router = express.Router();
const STAFF_ROLES = ["support", "editor", "admin", "super_admin"];

router.use(protect, requireRole(STAFF_ROLES));

// GET /api/notifications/admin — Admin notification feed & unread count
router.get("/admin", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 25,
      maxLimit: 100,
    });

    const filter = { targetUserId: null };
    if (req.query.category) {
      filter.category = String(req.query.category).trim();
    }
    if (req.query.unreadOnly === "true") {
      filter.isRead = false;
    }

    const [items, total, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({ targetUserId: null, isRead: false }),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Notifications fetched.",
      data: { unreadCount, items },
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/notifications/admin/:id/read — Mark single admin notification read
router.patch("/admin/:id/read", async (req, res, next) => {
  try {
    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, targetUserId: null },
      { isRead: true },
      { new: true }
    ).lean();

    if (!updated) {
      return sendError(res, {
        status: 404,
        code: "NOT_FOUND",
        message: "Notification not found.",
      });
    }

    return sendSuccess(res, {
      status: 200,
      message: "Notification marked as read.",
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/notifications/admin/read-all — Mark all admin notifications read
router.post("/admin/read-all", async (req, res, next) => {
  try {
    await Notification.updateMany(
      { targetUserId: null, isRead: false },
      { $set: { isRead: true } }
    );
    return sendSuccess(res, {
      status: 200,
      message: "All notifications marked as read.",
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;