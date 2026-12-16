import express from "express";
import ContactMessage from "../models/ContactMessage.js";
import Notification from "../models/Notification.js";
import AdminLog from "../models/AdminLog.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
} from "../middleware/errorMiddleware.js";

const router = express.Router();
const STAFF_ROLES = ["support", "editor", "admin", "super_admin"];

// POST /api/contact — Public contact form submission
router.post("/", async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const subject = String(req.body?.subject || "").trim();
    const message = String(req.body?.message || "").trim();

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Valid name, email, and message (at least 5 characters) are required.",
      });
    }

    const created = await ContactMessage.create({
      name,
      email,
      subject,
      message,
      status: "new",
    });

    await Notification.create({
      category: "message",
      title: `New contact message from ${name}`,
      body: subject || message.slice(0, 100),
      targetUserId: null,
    });

    return sendSuccess(res, {
      status: 201,
      message: "Thank you! Your message has been received.",
      data: { id: created._id, status: created.status },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/contact/admin — Staff list of messages
router.get("/admin", protect, requireRole(STAFF_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 25,
      maxLimit: 200,
    });

    const filter = {};
    if (req.query.status) {
      filter.status = String(req.query.status).trim();
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { subject: { $regex: q, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ContactMessage.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Contact messages fetched.",
      data: items,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/contact/admin/:id — Update status & add internal note
router.patch("/admin/:id", protect, requireRole(STAFF_ROLES), async (req, res, next) => {
  try {
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) {
      return sendError(res, {
        status: 404,
        code: "MESSAGE_NOT_FOUND",
        message: "Contact message not found.",
      });
    }

    if (
      req.body?.status &&
      ["new", "in_progress", "resolved", "archived"].includes(req.body.status)
    ) {
      msg.status = req.body.status;
    }

    if (req.body?.note && String(req.body.note).trim()) {
      msg.internalNotes.push({
        note: String(req.body.note).trim(),
        byUserId: req.user._id,
        at: new Date(),
      });
    }

    await msg.save();

    await AdminLog.create({
      adminId: req.user._id,
      action: "CONTACT_MESSAGE_UPDATED",
      targetType: "ContactMessage",
      targetId: String(msg._id),
      meta: { status: msg.status },
    }).catch(() => {});

    return sendSuccess(res, {
      status: 200,
      message: "Message updated.",
      data: msg,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;