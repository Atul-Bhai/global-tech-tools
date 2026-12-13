import express from "express";
import User from "../models/User.js";
import Tool from "../models/Tool.js";
import Category from "../models/Category.js";
import BlogPost from "../models/BlogPost.js";
import AffiliateProduct from "../models/AffiliateProduct.js";
import AffiliateClick from "../models/AffiliateClick.js";
import UsageLog from "../models/UsageLog.js";
import Feedback from "../models/Feedback.js";
import AdminLog from "../models/AdminLog.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("super_admin", "admin", "editor"));

// GET /api/admin/overview — Real database summary & 14-day series
router.get("/overview", async (req, res, next) => {
  try {
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      totalTools,
      totalCategories,
      totalPosts,
      totalAffiliateProducts,
      totalAffiliateClicks,
      totalToolRuns,
      unreadFeedback,
      subscribersCount,
      topTools,
      dailyUsage,
      dailyClicks,
    ] = await Promise.all([
      User.countDocuments(),
      Tool.countDocuments(),
      Category.countDocuments(),
      BlogPost.countDocuments(),
      AffiliateProduct.countDocuments(),
      AffiliateClick.countDocuments(),
      UsageLog.countDocuments(),
      Feedback.countDocuments({ status: "new" }),
      User.countDocuments({ "preferences.newsletterOptIn": true }),
      Tool.find({ usageCount: { $gt: 0 } })
        .sort({ usageCount: -1 })
        .limit(8)
        .select("slug name category usageCount -_id")
        .lean(),
      UsageLog.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      AffiliateClick.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return res.json({
      success: true,
      metrics: {
        totalUsers,
        totalTools,
        totalCategories,
        totalPosts,
        totalAffiliateProducts,
        totalAffiliateClicks,
        totalToolRuns,
        unreadFeedback,
        subscribersCount,
      },
      topTools,
      series: {
        dailyUsage: dailyUsage.map((d) => ({ date: d._id, count: d.count })),
        dailyClicks: dailyClicks.map((d) => ({ date: d._id, count: d.count })),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/users — List users
router.get("/users", authorizeRoles("super_admin", "admin"), async (req, res, next) => {
  try {
    const users = await User.find()
      .select("-password -passwordHash")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return res.json({ success: true, users });
  } catch (err) {
    return next(err);
  }
});

async function updateUserHandler(req, res, next) {
  try {
    const { role, isActive } = req.body || {};
    const updates = {};

    if (["user", "editor", "admin", "super_admin"].includes(role)) {
      if (role === "super_admin" && req.user.role !== "super_admin") {
        return res.status(403).json({
          success: false,
          message: "Only super_admin can assign super_admin role.",
        });
      }
      updates.role = role;
    }

    if (typeof isActive === "boolean") {
      updates.isActive = isActive;
    }

    const updated = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    }).select("-password -passwordHash");

    if (!updated) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    await AdminLog.create({
      adminId: req.user._id,
      adminEmail: req.user.email || "",
      action: "UPDATE_USER",
      resourceType: "user",
      resourceId: String(updated._id),
      details: JSON.stringify(updates),
    });

    return res.json({ success: true, user: updated });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/admin/users/:id and /api/admin/users/:id/role — Change role or active status
router.patch("/users/:id", authorizeRoles("super_admin", "admin"), updateUserHandler);
router.patch("/users/:id/role", authorizeRoles("super_admin", "admin"), updateUserHandler);

// GET /api/admin/messages — List contact / feedback messages
router.get("/messages", authorizeRoles("super_admin", "admin"), async (req, res, next) => {
  try {
    const messages = await Feedback.find().sort({ createdAt: -1 }).limit(200).lean();
    return res.json({ success: true, messages });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/messages/:id — Delete message
router.delete("/messages/:id", authorizeRoles("super_admin", "admin"), async (req, res, next) => {
  try {
    const deleted = await Feedback.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Message not found." });
    }
    return res.json({ success: true, message: "Message deleted." });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/subscribers — List newsletter opted-in users
router.get("/subscribers", authorizeRoles("super_admin", "admin"), async (req, res, next) => {
  try {
    const users = await User.find({ "preferences.newsletterOptIn": true })
      .select("email name createdAt")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();
    const subscribers = users.map((u) => ({
      id: u._id,
      email: u.email,
      name: u.name,
      createdAt: u.createdAt,
    }));
    return res.json({ success: true, subscribers });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/logs — Recent admin audit logs
router.get("/logs", authorizeRoles("super_admin", "admin"), async (req, res, next) => {
  try {
    const logs = await AdminLog.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.json({ success: true, logs });
  } catch (err) {
    return next(err);
  }
});

// GET /api/admin/export/usage.csv — Export real tool usage logs as CSV
router.get("/export/usage.csv", async (req, res, next) => {
  try {
    const logs = await UsageLog.find().sort({ createdAt: -1 }).limit(2000).lean();
    const header = "timestamp,toolSlug,category,action,lang,deviceType\n";
    const rows = logs
      .map((l) =>
        [
          new Date(l.createdAt).toISOString(),
          l.toolSlug || "",
          l.category || "",
          l.action || "",
          l.lang || "en",
          l.deviceType || "unknown",
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="tool-usage-report.csv"');
    return res.send(header + rows);
  } catch (err) {
    return next(err);
  }
});

export default router;