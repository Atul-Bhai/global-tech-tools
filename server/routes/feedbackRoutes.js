import express from "express";
import Feedback from "../models/Feedback.js";
import AdminLog from "../models/AdminLog.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// POST /api/feedback — Public feedback, tool suggestion, or bug report
router.post("/", async (req, res, next) => {
  try {
    const {
      name = "Visitor",
      email = "",
      type = "feedback",
      toolSlug = "",
      subject = "",
      message = "",
    } = req.body || {};

    const cleanMessage = String(message).trim();
    if (!cleanMessage || cleanMessage.length < 4) {
      return res.status(400).json({
        success: false,
        message: "Please provide a message of at least 4 characters.",
      });
    }

    const allowedTypes = ["feedback", "tool-request", "bug-report"];
    const entry = await Feedback.create({
      name: String(name).trim().slice(0, 100) || "Visitor",
      email: String(email).trim().toLowerCase().slice(0, 150),
      type: allowedTypes.includes(type) ? type : "feedback",
      toolSlug: String(toolSlug).trim().toLowerCase().slice(0, 100),
      subject: String(subject).trim().slice(0, 180),
      message: cleanMessage.slice(0, 4000),
    });

    return res.status(201).json({
      success: true,
      message: "Thank you! Your submission has been received.",
      id: entry._id,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/feedback — Admin view submissions
router.get(
  "/",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const { type = "", status = "" } = req.query;
      const filter = {};
      if (type) filter.type = type;
      if (status) filter.status = status;

      const items = await Feedback.find(filter).sort({ createdAt: -1 }).limit(200).lean();
      return res.json({ success: true, items });
    } catch (err) {
      return next(err);
    }
  }
);

// PATCH /api/feedback/:id — Admin mark read/resolved
router.patch(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin", "editor"),
  async (req, res, next) => {
    try {
      const { status, adminNote } = req.body || {};
      const updates = {};
      if (["new", "read", "resolved"].includes(status)) updates.status = status;
      if (typeof adminNote === "string") updates.adminNote = adminNote.trim().slice(0, 1000);

      const updated = await Feedback.findByIdAndUpdate(req.params.id, updates, {
        new: true,
      });

      if (!updated) {
        return res.status(404).json({ success: false, message: "Feedback item not found." });
      }

      await AdminLog.create({
        adminId: req.user._id,
        adminEmail: req.user.email || "",
        action: "UPDATE_FEEDBACK",
        resourceType: "feedback",
        resourceId: String(updated._id),
      });

      return res.json({ success: true, item: updated });
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/feedback/:id — Admin delete feedback
router.delete(
  "/:id",
  protect,
  authorizeRoles("super_admin", "admin"),
  async (req, res, next) => {
    try {
      const deleted = await Feedback.findByIdAndDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Feedback item not found." });
      }
      return res.json({ success: true, message: "Feedback deleted." });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;