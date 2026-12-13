import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import { connectDB } from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import trackingRoutes from "./routes/trackingRoutes.js";
import toolsRoutes from "./routes/toolsRoutes.js";
import categoriesRoutes from "./routes/categoriesRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import affiliateRoutes from "./routes/affiliateRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const configuredOrigins =
  process.env.CLIENT_URL ||
  process.env.CLIENT_ORIGIN ||
  "https://global.techtoolss.workers.dev,http://localhost:5173,http://127.0.0.1:5173";

const allowedOrigins = configuredOrigins
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

if (!allowedOrigins.includes("https://global.techtoolss.workers.dev")) {
  allowedOrigins.push("https://global.techtoolss.workers.dev");
}

app.set("trust proxy", 1);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again shortly." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts. Try again later." },
});

app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter);

// Core & existing routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/tracking", trackingRoutes);

// Expanded resource routes
app.use("/api/tools", toolsRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/affiliate", affiliateRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/settings", settingsRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    service: "Global Tech Tools API",
    health: "/api/health",
  });
});

app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err?.message || err);
    process.exit(1);
  });