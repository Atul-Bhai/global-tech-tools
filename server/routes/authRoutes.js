import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";
import { sendSuccess, sendError } from "../middleware/errorMiddleware.js";
import {
  signAuthToken,
  generateRandomToken,
  hashToken,
  getAuthCookieOptions,
} from "../utils/tokenUtils.js";

const router = express.Router();

function sanitizeUser(userDoc) {
  const u = typeof userDoc.toObject === "function" ? userDoc.toObject() : { ...userDoc };
  delete u.passwordHash;
  delete u.resetPasswordTokenHash;
  delete u.resetPasswordExpiresAt;
  delete u.emailVerifyTokenHash;
  delete u.emailVerifyExpiresAt;
  return u;
}

// POST /api/auth/register — Always creates a normal "user" role
router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!name || name.length < 2) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Name must be at least 2 characters.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Valid email address is required.",
      });
    }

    if (password.length < 8) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Password must be at least 8 characters.",
      });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return sendError(res, {
        status: 409,
        code: "EMAIL_EXISTS",
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const created = await User.create({
      name,
      email,
      passwordHash,
      role: "user",
      status: "active",
    });

    const token = signAuthToken(created);
    res.cookie("gtt_token", token, getAuthCookieOptions());

    return sendSuccess(res, {
      status: 201,
      message: "Account created successfully.",
      data: {
        token,
        user: sanitizeUser(created),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      return sendError(res, {
        status: 401,
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      });
    }

    if (user.status === "suspended" || user.status === "deleted") {
      return sendError(res, {
        status: 403,
        code: "ACCOUNT_RESTRICTED",
        message: `Account is ${user.status}.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, {
        status: 401,
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password.",
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signAuthToken(user);
    res.cookie("gtt_token", token, getAuthCookieOptions());

    return sendSuccess(res, {
      status: 200,
      message: "Logged in successfully.",
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/logout
router.post("/logout", protect, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { tokenVersion: 1 },
    });

    res.clearCookie("gtt_token", {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });

    return sendSuccess(res, {
      status: 200,
      message: "Logged out successfully.",
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me
router.get("/me", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return sendError(res, {
        status: 404,
        code: "USER_NOT_FOUND",
        message: "User not found.",
      });
    }
    return sendSuccess(res, {
      status: 200,
      message: "Profile fetched.",
      data: { user: sanitizeUser(user) },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Email is required.",
      });
    }

    const user = await User.findOne({ email }).select(
      "+resetPasswordTokenHash +resetPasswordExpiresAt"
    );

    if (user && user.status === "active") {
      const rawResetToken = generateRandomToken(32);
      user.resetPasswordTokenHash = hashToken(rawResetToken);
      user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      // Send rawResetToken via email service only when email provider is configured.
      if (process.env.NODE_ENV !== "production") {
        return sendSuccess(res, {
          status: 200,
          message: "Password reset token generated for non-production testing.",
          data: { resetToken: rawResetToken, expiresInMinutes: 15 },
        });
      }
    }

    return sendSuccess(res, {
      status: 200,
      message: "If that email is registered, reset instructions have been processed.",
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/reset-password
router.post("/reset-password", async (req, res, next) => {
  try {
    const token = String(req.body?.token || "").trim();
    const newPassword = String(req.body?.password || "");

    if (!token || newPassword.length < 8) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Valid token and a password of at least 8 characters are required.",
      });
    }

    const tokenHash = hashToken(token);
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
      status: "active",
    }).select("+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt");

    if (!user) {
      return sendError(res, {
        status: 400,
        code: "INVALID_RESET_TOKEN",
        message: "Reset token is invalid or has expired.",
      });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    user.tokenVersion = Number(user.tokenVersion || 0) + 1;
    await user.save();

    return sendSuccess(res, {
      status: 200,
      message: "Password reset successfully. Please log in again.",
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/change-password
router.post("/change-password", protect, async (req, res, next) => {
  try {
    const currentPassword = String(req.body?.currentPassword || "");
    const newPassword = String(req.body?.newPassword || "");

    if (!currentPassword || newPassword.length < 8) {
      return sendError(res, {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Current password and a new password (min 8 chars) are required.",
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

    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) {
      return sendError(res, {
        status: 401,
        code: "INVALID_PASSWORD",
        message: "Current password is incorrect.",
      });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.tokenVersion = Number(user.tokenVersion || 0) + 1;
    await user.save();

    return sendSuccess(res, {
      status: 200,
      message: "Password updated successfully.",
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;