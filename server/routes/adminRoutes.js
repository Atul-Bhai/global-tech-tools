import express from "express";
import User from "../models/User.js";
import Tool from "../models/Tool.js";
import Category from "../models/Category.js";
import BlogPost from "../models/BlogPost.js";
import AffiliateProduct from "../models/AffiliateProduct.js";
import AffiliateClick from "../models/AffiliateClick.js";
import { AdsSettings } from "../models/AdsSettings.js";
import ContactMessage from "../models/ContactMessage.js";
import Feedback from "../models/Feedback.js";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";
import UsageLog from "../models/UsageLog.js";
import AdminLog from "../models/AdminLog.js";
import SiteSettings from "../models/SiteSettings.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
  parseSort,
} from "../middleware/errorMiddleware.js";

const router = express.Router();

const STAFF_ROLES = ["support", "editor", "admin", "super_admin"];
const ADMIN_ONLY_ROLES = ["admin", "super_admin"];

// Protect all /api/admin routes and block normal users
router.use(protect, requireRole(STAFF_ROLES));

async function recordAdminLog(req, { action, targetType = "", targetId = "", meta = {} }) {
  try {
    await AdminLog.create({
      adminId: req.user._id,
      action,
      targetType,
      targetId: String(targetId || ""),
      requestId: req.headers["x-request-id"] || "",
      meta,
    });
  } catch (err) {
    console.error("AdminLog write error:", err?.message || err);
  }
}

function resolveDateRange(query = {}) {
  const range = String(query.range || "30d").toLowerCase();
  const now = new Date();
  let startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  let endDate = now;

  if (range === "today") {
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  } else if (range === "7d") {
    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (range === "30d") {
    startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (range === "90d") {
    startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  } else if (range === "custom" && query.startDate) {
    const parsedStart = new Date(query.startDate);
    if (!Number.isNaN(parsedStart.getTime())) startDate = parsedStart;
    if (query.endDate) {
      const parsedEnd = new Date(query.endDate);
      if (!Number.isNaN(parsedEnd.getTime())) endDate = parsedEnd;
    }
  }

  return { range, startDate, endDate };
}

function toCsv(rows = [], headers = []) {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? "" : String(val);
    if (str.includes('"') || str.includes(",") || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const headerLine = headers.map((h) => escapeCell(h.label)).join(",");
  const dataLines = rows.map((row) =>
    headers.map((h) => escapeCell(row[h.key])).join(",")
  );
  return [headerLine, ...dataLines].join("\n");
}

// 1. GET /api/admin/overview — Preserved core overview + date filter + real KPIs
router.get("/overview", async (req, res, next) => {
  try {
    const { range, startDate, endDate } = resolveDateRange(req.query);
    const dateFilter = { createdAt: { $gte: startDate, $lte: endDate } };

    const [
      totalUsers,
      newUsers,
      totalTools,
      activeTools,
      totalCategories,
      totalToolUsage,
      publishedBlogPosts,
      totalAffiliateProducts,
      affiliateClicks,
      verifiedConversionsAgg,
      unreadMessages,
      totalMessages,
      openFeedbackCount,
      newsletterSubscribers,
      adsSettings,
      recentLogs,
    ] = await Promise.all([
      User.countDocuments({ status: { $ne: "deleted" } }),
      User.countDocuments({ status: { $ne: "deleted" }, ...dateFilter }),
      Tool.countDocuments({ status: { $ne: "deleted" } }),
      Tool.countDocuments({ status: "active", isPublished: true }),
      Category.countDocuments({ status: "active" }),
      UsageLog.countDocuments(dateFilter),
      BlogPost.countDocuments({ status: "published" }),
      AffiliateProduct.countDocuments({ status: "active" }),
      AffiliateClick.countDocuments(dateFilter),
      AffiliateClick.aggregate([
        {
          $match: {
            ...dateFilter,
            "verifiedConversion.isVerified": true,
            "verifiedConversion.conversionStatus": "confirmed",
          },
        },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            confirmedCommission: {
              $sum: { $ifNull: ["$verifiedConversion.commissionAmount", 0] },
            },
          },
        },
      ]),
      ContactMessage.countDocuments({ status: "new" }),
      ContactMessage.countDocuments({}),
      Feedback.countDocuments({ status: { $in: ["new", "in_progress"] } }),
      NewsletterSubscriber.countDocuments({ status: "subscribed" }),
      AdsSettings.findOne({ key: "default" }).lean(),
      AdminLog.find({})
        .sort({ createdAt: -1 })
        .limit(10)
        .populate("adminId", "name email role")
        .lean(),
    ]);

    const verifiedConversions = verifiedConversionsAgg[0]?.count || 0;
    const confirmedCommission = verifiedConversionsAgg[0]?.confirmedCommission || 0;

    return sendSuccess(res, {
      status: 200,
      message: "Admin overview fetched.",
      data: {
        range,
        period: { startDate, endDate },
        kpis: {
          totalUsers,
          newUsers,
          totalTools,
          activeTools,
          totalCategories,
          totalToolUsage,
          publishedBlogPosts,
          totalAffiliateProducts,
          affiliateClicks,
          verifiedConversions,
          confirmedCommission,
          unreadMessages,
          totalMessages,
          openFeedbackCount,
          newsletterSubscribers,
          adImpressions: null,
          verifiedAdRevenue: null,
          adsReportingStatus: adsSettings?.reportingConnected
            ? "connected"
            : "Reporting integration not connected.",
        },
        recentActivity: recentLogs,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// 2. GET /api/admin/users — Preserved core users list with search, filters, pagination & CSV export
router.get("/users", requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const sort = parseSort(req.query.sort, ["createdAt", "name", "email", "role", "lastLoginAt"]);
    const filter = {};

    if (req.query.status) {
      filter.status = String(req.query.status);
    } else {
      filter.status = { $ne: "deleted" };
    }

    if (req.query.role) {
      filter.role = String(req.query.role);
    }

    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }

    if (String(req.query.export || "").toLowerCase() === "csv") {
      const allUsers = await User.find(filter)
        .select("name email role status isEmailVerified lastLoginAt createdAt")
        .sort(sort)
        .limit(5000)
        .lean();

      const csv = toCsv(allUsers, [
        { key: "_id", label: "ID" },
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "role", label: "Role" },
        { key: "status", label: "Status" },
        { key: "isEmailVerified", label: "Verified" },
        { key: "createdAt", label: "CreatedAt" },
      ]);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="users-export.csv"');
      return res.status(200).send(csv);
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-passwordHash")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Users fetched.",
      data: users,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/users/:id/role — Role change with strict authorization
router.patch("/users/:id/role", requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const newRole = String(req.body?.role || "").trim();
    const allowedRoles = ["user", "support", "editor", "admin", "super_admin"];
    if (!allowedRoles.includes(newRole)) {
      return sendError(res, {
        status: 400,
        code: "INVALID_ROLE",
        message: "Invalid role specified.",
      });
    }

    if (newRole === "super_admin" && req.user.role !== "super_admin") {
      return sendError(res, {
        status: 403,
        code: "FORBIDDEN",
        message: "Only Super Admin can assign the Super Admin role.",
      });
    }

    const target = await User.findById(req.params.id);
    if (!target) {
      return sendError(res, { status: 404, code: "NOT_FOUND", message: "User not found." });
    }

    if (String(target._id) === String(req.user._id)) {
      return sendError(res, {
        status: 400,
        code: "SELF_ROLE_CHANGE",
        message: "You cannot change your own role.",
      });
    }

    if (target.role === "super_admin" && req.user.role !== "super_admin") {
      return sendError(res, {
        status: 403,
        code: "FORBIDDEN",
        message: "Cannot modify a Super Admin account.",
      });
    }

    const previousRole = target.role;
    target.role = newRole;
    target.tokenVersion = Number(target.tokenVersion || 0) + 1;
    await target.save();

    await recordAdminLog(req, {
      action: "USER_ROLE_UPDATED",
      targetType: "User",
      targetId: target._id,
      meta: { previousRole, newRole },
    });

    return sendSuccess(res, {
      status: 200,
      message: "User role updated.",
      data: { id: target._id, role: target.role },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/users/:id/status — Suspend / Activate / Soft-Delete safeguard
router.patch("/users/:id/status", requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const status = String(req.body?.status || "").trim();
    if (!["active", "suspended", "deleted"].includes(status)) {
      return sendError(res, {
        status: 400,
        code: "INVALID_STATUS",
        message: "Status must be active, suspended, or deleted.",
      });
    }

    const target = await User.findById(req.params.id);
    if (!target) {
      return sendError(res, { status: 404, code: "NOT_FOUND", message: "User not found." });
    }

    if (String(target._id) === String(req.user._id)) {
      return sendError(res, {
        status: 400,
        code: "SELF_STATUS_CHANGE",
        message: "You cannot suspend or delete your own account.",
      });
    }

    if (target.role === "super_admin") {
      return sendError(res, {
        status: 403,
        code: "FORBIDDEN",
        message: "Super Admin account cannot be suspended or deleted here.",
      });
    }

    target.status = status;
    target.deletedAt = status === "deleted" ? new Date() : null;
    if (status !== "active") {
      target.tokenVersion = Number(target.tokenVersion || 0) + 1;
    }
    await target.save();

    await recordAdminLog(req, {
      action: "USER_STATUS_UPDATED",
      targetType: "User",
      targetId: target._id,
      meta: { status },
    });

    return sendSuccess(res, {
      status: 200,
      message: `User status updated to ${status}.`,
      data: { id: target._id, status: target.status },
    });
  } catch (err) {
    return next(err);
  }
});

// 3. GET /api/admin/messages — Preserved core contact messages endpoint
router.get("/messages", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const sort = parseSort(req.query.sort, ["createdAt", "status"]);
    const filter = {};

    if (req.query.status) {
      filter.status = String(req.query.status);
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { subject: { $regex: q, $options: "i" } },
      ];
    }

    const [messages, total] = await Promise.all([
      ContactMessage.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      ContactMessage.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Messages fetched.",
      data: messages,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// 4. GET /api/admin/subscribers — Preserved core newsletter subscribers endpoint
router.get("/subscribers", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const sort = parseSort(req.query.sort, ["createdAt", "email", "status"]);
    const filter = {};

    if (req.query.status) {
      filter.status = String(req.query.status);
    }
    if (req.query.search) {
      filter.email = { $regex: String(req.query.search).trim(), $options: "i" };
    }

    const [subscribers, total] = await Promise.all([
      NewsletterSubscriber.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      NewsletterSubscriber.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Subscribers fetched.",
      data: subscribers,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// 5. GET /api/admin/roles — Roles & permission matrix reference
router.get("/roles", requireRole(ADMIN_ONLY_ROLES), (req, res) => {
  return sendSuccess(res, {
    status: 200,
    message: "Role definitions fetched.",
    data: [
      {
        role: "super_admin",
        label: "Super Admin",
        description: "Full platform access including roles, security, settings, and logs.",
      },
      {
        role: "admin",
        label: "Admin",
        description: "Manage users, tools, categories, blog, affiliates, ads, SEO, and reports.",
      },
      {
        role: "editor",
        label: "Editor",
        description: "Manage tools, categories, blog posts, translations, SEO, and media.",
      },
      {
        role: "support",
        label: "Support",
        description: "View overview and handle contact messages, feedback, and subscribers.",
      },
      {
        role: "user",
        label: "Normal User",
        description: "Standard user dashboard access only; blocked from all Admin APIs.",
      },
    ],
  });
});

// 6. GET /api/admin/activity-logs — Admin audit logs
router.get("/activity-logs", requireRole(ADMIN_ONLY_ROLES), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    if (req.query.action) {
      filter.action = String(req.query.action).trim();
    }

    const [logs, total] = await Promise.all([
      AdminLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("adminId", "name email role")
        .lean(),
      AdminLog.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Activity logs fetched.",
      data: logs,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;