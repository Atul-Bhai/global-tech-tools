import express from "express";
import mongoose from "mongoose";
import { sendSuccess } from "../middleware/errorMiddleware.js";

const router = express.Router();

// GET /api/health — Service & MongoDB connection status
router.get("/", (req, res) => {
  const dbStateMap = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  const readyState = mongoose.connection.readyState;

  return sendSuccess(res, {
    status: readyState === 1 ? 200 : 503,
    message: readyState === 1 ? "Service healthy." : "Database unavailable.",
    data: {
      status: readyState === 1 ? "ok" : "degraded",
      database: dbStateMap[readyState] || "unknown",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;