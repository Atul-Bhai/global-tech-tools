import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Favorite from "../models/Favorite.js";
import UsageLog from "../models/UsageLog.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/user/profile — Get current user profile, favorites, and recent usage
router.get("/profile", protect, async (req, res, next) => {
  try {
    const [favorites, recentUsage] = await Promise.all([
      Favorite.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
      UsageLog.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(30).lean(),
    ]);

    return res.json({
      success: true,
      user: req.user,
      favorites,
      recentUsage,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/user/profile — Update name or preferences (language/theme)
router.put("/profile", protect, async (req, res, next) => {
  try {
    const { name, preferredLanguage, preferredTheme } = req.body || {};
    const updates = {};

    if (typeof name === "string" && name.trim()) {
      updates.name = name.trim().slice(0, 100);
    }
    if (["en", "hi"].includes(preferredLanguage)) {
      updates.preferredLanguage = preferredLanguage;
    }
    if (["light", "dark"].includes(preferredTheme)) {
      updates.preferredTheme = preferredTheme;
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select("-password -passwordHash");

    return res.json({ success: true, user: updated });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/user/password — Change password
router.put("/password", protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Current password and a new password (min 6 chars) are required.",
      });
    }

    const userWithSecret = await User.findById(req.user._id);
    const storedHash = userWithSecret?.password || userWithSecret?.passwordHash;
    if (!storedHash) {
      return res.status(400).json({
        success: false,
        message: "Password update is unavailable for this account.",
      });
    }

    const isMatch = await bcrypt.compare(String(currentPassword), storedHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(String(newPassword), salt);

    if (userWithSecret.passwordHash !== undefined) {
      userWithSecret.passwordHash = hashed;
    } else {
      userWithSecret.password = hashed;
    }
    await userWithSecret.save();

    return res.json({ success: true, message: "Password updated successfully." });
  } catch (err) {
    return next(err);
  }
});

// POST /api/user/favorites/toggle — Toggle favorite tool or article
router.post("/favorites/toggle", protect, async (req, res, next) => {
  try {
    const { itemType = "tool", itemId } = req.body || {};
    const cleanId = String(itemId || "").trim().toLowerCase();
    const validType = ["tool", "article", "affiliate"].includes(itemType) ? itemType : "tool";

    if (!cleanId) {
      return res.status(400).json({ success: false, message: "itemId is required." });
    }

    const existing = await Favorite.findOne({
      userId: req.user._id,
      itemType: validType,
      itemId: cleanId,
    });

    if (existing) {
      await existing.deleteOne();
      return res.json({ success: true, saved: false, itemId: cleanId, itemType: validType });
    }

    await Favorite.create({
      userId: req.user._id,
      itemType: validType,
      itemId: cleanId,
    });

    return res.status(201).json({ success: true, saved: true, itemId: cleanId, itemType: validType });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/user/account — Delete own user account & personal data
router.delete("/account", protect, async (req, res, next) => {
  try {
    await Promise.all([
      Favorite.deleteMany({ userId: req.user._id }),
      UsageLog.updateMany({ userId: req.user._id }, { $set: { userId: null } }),
      User.findByIdAndDelete(req.user._id),
    ]);

    return res.json({ success: true, message: "Account deleted successfully." });
  } catch (err) {
    return next(err);
  }
});

export default router;