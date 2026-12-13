const express = require("express");
const rateLimit = require("express-rate-limit");
const ContactMessage = require("../models/ContactMessage");

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many messages sent. Try again later." },
});

router.post("/", contactLimiter, async (req, res, next) => {
  try {
    const { name, email, subject, message, lang } = req.body || {};
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const created = await ContactMessage.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      subject: String(subject).trim(),
      message: String(message).trim(),
      lang: lang === "hi" ? "hi" : "en",
    });

    return res.status(201).json({
      success: true,
      message: "Message saved successfully.",
      data: { id: created._id, createdAt: created.createdAt },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;