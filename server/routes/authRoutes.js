const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");
const { signAuthToken, generateRandomToken, hashToken } = require("../utils/tokenUtils");

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    preferences: user.preferences,
    savedTools: user.savedTools,
    usageHistory: user.usageHistory,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, lang } = req.body || {};
    if (!name || !email || !password || String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Name, valid email, and password (min 8 chars) are required.",
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered." });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const verifyToken = generateRandomToken();

    const user = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      passwordHash,
      isEmailVerified: false,
      emailVerifyTokenHash: hashToken(verifyToken),
      emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      preferences: { lang: lang === "hi" ? "hi" : "en" },
    });

    const token = signAuthToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: "Account created. Verify email using the verification token when email service is wired.",
      token,
      verificationToken: verifyToken,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(String(password), user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    const token = signAuthToken(user._id, user.role);
    return res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/verify-email
router.post("/verify-email", async (req, res, next) => {
  try {
    const { token } = req.body || {};
    if (!token) {
      return res.status(400).json({ success: false, message: "Verification token required." });
    }

    const tokenHash = hashToken(String(token).trim());
    const user = await User.findOne({
      emailVerifyTokenHash: tokenHash,
      emailVerifyExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired token." });
    }

    user.isEmailVerified = true;
    user.emailVerifyTokenHash = null;
    user.emailVerifyExpires = null;
    await user.save();

    return res.status(200).json({ success: true, message: "Email verified successfully." });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required." });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If that email exists, a reset token has been generated.",
      });
    }

    const resetToken = generateRandomToken();
    user.resetPasswordTokenHash = hashToken(resetToken);
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset token generated (connect transactional email provider in production).",
      resetToken,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/reset-password
router.post("/reset-password", async (req, res, next) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword || String(newPassword).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Valid token and new password (min 8 chars) are required.",
      });
    }

    const tokenHash = hashToken(String(token).trim());
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid or expired reset token." });
    }

    user.passwordHash = await bcrypt.hash(String(newPassword), 12);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.status(200).json({ success: true, message: "Password updated successfully." });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me
router.get("/me", protect, (req, res) => {
  return res.status(200).json({ success: true, user: sanitizeUser(req.user) });
});

module.exports = router;