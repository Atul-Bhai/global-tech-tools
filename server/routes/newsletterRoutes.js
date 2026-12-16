import express from "express";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
} from "../middleware/errorMiddleware.js";

const router = express.Router();
const STAFF_ROLES = ["support", "editor", "admin", "super_admin"];

// POST /api/newsletter/subscribe
router.post("/subscribe", async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendError(res, {
        status: 400,
        code: "INVALID_EMAIL",
        message: "Please enter a valid email address.",
      });
    }

    const subscriber = await NewsletterSubscriber.findOneAndUpdate(
      { email },
      {
        email,
        lang: String(req.body?.lang || "en").trim().toLowerCase(),
        source: String(req.body?.source || "website").trim(),
        status: "subscribed",
        unsubscribedAt: null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return sendSuccess(res, {
      status: 201,
      message: "Subscribed to newsletter.",
      data: { email: subscriber.email, status: subscriber.status },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/newsletter/unsubscribe
router.post("/unsubscribe", async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Email is required.",
      });
    }

    await NewsletterSubscriber.findOneAndUpdate(
      { email },
      { status: "unsubscribed", unsubscribedAt: new Date() }
    );

    return sendSuccess(res, {
      status: 200,
      message: "You have been unsubscribed.",
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/newsletter/admin/list — Staff list with pagination & status filter
router.get("/admin/list", protect, requireRole(STAFF_ROLES), async (req, res, next) => {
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
      filter.email = { $regex: String(req.query.search).trim(), $options: "i" };
    }

    const [items, total] = await Promise.all([
      NewsletterSubscriber.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      NewsletterSubscriber.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Subscribers fetched.",
      data: items,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/newsletter/admin/export — CSV export for staff
router.get("/admin/export", protect, requireRole(STAFF_ROLES), async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: String(req.query.status) } : {};
    const list = await NewsletterSubscriber.find(filter)
      .sort({ createdAt: -1 })
      .limit(10000)
      .lean();

    const lines = [
      "Email,Language,Status,Source,SubscribedAt",
      ...list.map(
        (s) =>
          `"${s.email}","${s.lang || "en"}","${s.status}","${s.source || ""}","${
            s.createdAt ? new Date(s.createdAt).toISOString() : ""
          }"`
      ),
    ];

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="newsletter-subscribers.csv"'
    );
    return res.status(200).send(lines.join("\n"));
  } catch (err) {
    return next(err);
  }
});

export default router;