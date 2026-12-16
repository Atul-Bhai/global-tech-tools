import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Favorite from "../models/Favorite.js";
import UsageLog from "../models/UsageLog.js";
import Tool from "../models/Tool.js";
import Notification from "../models/Notification.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  sendSuccess,
  sendError,
  parsePagination,
  buildPaginationMeta,
} from "../middleware/errorMiddleware.js";

const router = express.Router();

// All /api/user/* routes require an authenticated active user
router.use(protect);

// GET /api/user/dashboard — Summary for User Dashboard
router.get("/dashboard", async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [user, favoritesCount, usageCount, recentLogs, unreadNotifications] =
      await Promise.all([
        User.findById(userId).lean(),
        Favorite.countDocuments({ userId }),
        UsageLog.countDocuments({ userId }),
        UsageLog.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),
        Notification.countDocuments({ targetUserId: userId, isRead: false }),
      ]);

    const recentSlugs = Array.isArray(user?.recentToolSlugs)
      ? user.recentToolSlugs.slice(0, 10)
      : [];

    const recentTools = recentSlugs.length
      ? await Tool.find({ slug: { $in: recentSlugs }, status: "active" })
          .select("toolId slug path name shortDescription categorySlug icon")
          .lean()
      : [];

    return sendSuccess(res, {
      status: 200,
      message: "User dashboard loaded.",
      data: {
        profile: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          preferences: user.preferences,
          lastLoginAt: user.lastLoginAt,
          createdAt: user.createdAt,
        },
        stats: {
          favoritesCount,
          totalRuns: usageCount,
          unreadNotifications,
        },
        recentTools,
        recentHistory: recentLogs,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/user/profile — Update user name & preferences (language, theme, newsletterOptIn)
router.patch("/profile", async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return sendError(res, {
        status: 404,
        code: "USER_NOT_FOUND",
        message: "User not found.",
      });
    }

    if (req.body?.name !== undefined) {
      const name = String(req.body.name).trim();
      if (name.length < 2) {
        return sendError(res, {
          status: 400,
          code: "VALIDATION_ERROR",
          message: "Name must be at least 2 characters.",
        });
      }
      user.name = name;
    }

    if (req.body?.preferences && typeof req.body.preferences === "object") {
      const { lang, theme, newsletterOptIn } = req.body.preferences;
      if (lang !== undefined && String(lang).trim()) {
        user.preferences.lang = String(lang).trim().toLowerCase();
      }
      if (theme !== undefined && ["light", "dark", "system"].includes(theme)) {
        user.preferences.theme = theme;
      }
      if (newsletterOptIn !== undefined) {
        user.preferences.newsletterOptIn = Boolean(newsletterOptIn);
      }
    }

    await user.save();

    return sendSuccess(res, {
      status: 200,
      message: "Profile and preferences updated.",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/user/favorites — List logged-in user's favorite tools
router.get("/favorites", async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const slugs = favorites.map((f) => f.toolSlug);
    const tools = slugs.length
      ? await Tool.find({ slug: { $in: slugs }, status: "active" })
          .select("toolId slug path name shortDescription categorySlug icon")
          .lean()
      : [];

    const toolMap = new Map(tools.map((t) => [t.slug, t]));
    const items = favorites.map((fav) => ({
      id: fav._id,
      toolSlug: fav.toolSlug,
      createdAt: fav.createdAt,
      tool: toolMap.get(fav.toolSlug) || null,
    }));

    return sendSuccess(res, {
      status: 200,
      message: "Favorites fetched.",
      data: items,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/user/favorites — Add a tool to favorites
router.post("/favorites", async (req, res, next) => {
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
    if (!tool) {
      return sendError(res, {
        status: 404,
        code: "TOOL_NOT_FOUND",
        message: "Tool not found.",
      });
    }

    const favorite = await Favorite.findOneAndUpdate(
      { userId: req.user._id, toolSlug },
      { userId: req.user._id, toolSlug, toolId: tool.toolId },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return sendSuccess(res, {
      status: 201,
      message: "Added to favorites.",
      data: favorite,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/user/favorites/:toolSlug — Remove a tool from favorites
router.delete("/favorites/:toolSlug", async (req, res, next) => {
  try {
    const toolSlug = String(req.params.toolSlug || "").trim().toLowerCase();
    await Favorite.deleteOne({ userId: req.user._id, toolSlug });

    return sendSuccess(res, {
      status: 200,
      message: "Removed from favorites.",
      data: { toolSlug },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/user/history — Paginated tool usage history for current user
router.get("/history", async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 20,
      maxLimit: 100,
    });

    const filter = { userId: req.user._id };
    if (req.query.toolSlug) {
      filter.toolSlug = String(req.query.toolSlug).trim().toLowerCase();
    }

    const [logs, total] = await Promise.all([
      UsageLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      UsageLog.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Tool usage history fetched.",
      data: logs,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/user/history — Clear current user's personal usage history
router.delete("/history", async (req, res, next) => {
  try {
    await Promise.all([
      UsageLog.deleteMany({ userId: req.user._id }),
      User.findByIdAndUpdate(req.user._id, { $set: { recentToolSlugs: [] } }),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Tool history cleared.",
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/user/notifications — User-specific notifications
router.get("/notifications", async (req, res, next) => {
  try {
    const notifications = await Notification.find({ targetUserId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return sendSuccess(res, {
      status: 200,
      message: "Notifications fetched.",
      data: notifications,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/user/notifications/:id/read — Mark notification read (ownership enforced)
router.patch("/notifications/:id/read", async (req, res, next) => {
  try {
    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, targetUserId: req.user._id },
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

// DELETE /api/user/account — Safe self-account deletion with password verification
router.delete("/account", async (req, res, next) => {
  try {
    const password = String(req.body?.password || "");
    if (!password) {
      return sendError(res, {
        status: 400,
        code: "PASSWORD_REQUIRED",
        message: "Current password is required to delete your account.",
      });
    }

    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!user) {
      return sendError(res, {
        status: 404,
        code: "USER_NOT_FOUND",
        message: "User not found.",
      });
    }

    if (user.role === "super_admin") {
      return sendError(res, {
        status: 403,
        code: "FORBIDDEN",
        message: "Super Admin account cannot be self-deleted here.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, {
        status: 401,
        code: "INVALID_PASSWORD",
        message: "Password is incorrect.",
      });
    }

    user.status = "deleted";
    user.deletedAt = new Date();
    user.tokenVersion = Number(user.tokenVersion || 0) + 1;
    await user.save();

    await Favorite.deleteMany({ userId: user._id });

    res.clearCookie("gtt_token", {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });

    return sendSuccess(res, {
      status: 200,
      message: "Account deleted successfully.",
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;