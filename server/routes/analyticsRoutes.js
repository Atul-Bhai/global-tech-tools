import express from "express";
import UsageLog from "../models/UsageLog.js";
import ToolEvent from "../models/ToolEvent.js";
import User from "../models/User.js";
import Tool from "../models/Tool.js";
import BlogPost from "../models/BlogPost.js";
import AffiliateClick from "../models/AffiliateClick.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import { sendSuccess } from "../middleware/errorMiddleware.js";

const router = express.Router();
const STAFF_ROLES = ["support", "editor", "admin", "super_admin"];

router.use(protect, requireRole(STAFF_ROLES));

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

// GET /api/analytics/admin/charts — Real aggregated datasets for AdminChartsPanel
router.get("/admin/charts", async (req, res, next) => {
  try {
    const { range, startDate, endDate } = resolveDateRange(req.query);
    const matchStage = {
      createdAt: { $gte: startDate, $lte: endDate },
    };

    if (req.query.category) {
      matchStage.categorySlug = String(req.query.category).trim().toLowerCase();
    }
    if (req.query.lang) {
      matchStage.lang = String(req.query.lang).trim().toLowerCase();
    }

    const [
      usageOverTime,
      topTools,
      categoryDistribution,
      deviceBreakdown,
      languageBreakdown,
      userGrowth,
      affiliateClicksOverTime,
      eventCounts,
    ] = await Promise.all([
      UsageLog.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            runs: { $sum: 1 },
            errors: {
              $sum: { $cond: [{ $eq: ["$status", "error"] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, date: "$_id", runs: 1, errors: 1 } },
      ]),

      UsageLog.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: "$toolSlug",
            runs: { $sum: 1 },
            avgDurationMs: { $avg: "$durationMs" },
          },
        },
        { $sort: { runs: -1 } },
        { $limit: 10 },
        {
          $project: {
            _id: 0,
            toolSlug: "$_id",
            runs: 1,
            avgDurationMs: { $round: ["$avgDurationMs", 0] },
          },
        },
      ]),

      UsageLog.aggregate([
        { $match: { ...matchStage, categorySlug: { $ne: "" } } },
        {
          $group: {
            _id: "$categorySlug",
            runs: { $sum: 1 },
          },
        },
        { $sort: { runs: -1 } },
        { $limit: 12 },
        { $project: { _id: 0, categorySlug: "$_id", runs: 1 } },
      ]),

      UsageLog.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $ifNull: ["$deviceType", "unknown"] },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $project: { _id: 0, deviceType: "$_id", count: 1 } },
      ]),

      UsageLog.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $ifNull: ["$lang", "en"] },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $project: { _id: 0, lang: "$_id", count: 1 } },
      ]),

      User.aggregate([
        {
          $match: {
            status: { $ne: "deleted" },
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            newUsers: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, date: "$_id", newUsers: 1 } },
      ]),

      AffiliateClick.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            clicks: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, date: "$_id", clicks: 1 } },
      ]),

      ToolEvent.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: "$eventName",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, eventName: "$_id", count: 1 } },
      ]),
    ]);

    return sendSuccess(res, {
      status: 200,
      message: "Analytics chart datasets fetched.",
      data: {
        range,
        period: { startDate, endDate },
        usageOverTime,
        topTools,
        categoryDistribution,
        deviceBreakdown,
        languageBreakdown,
        userGrowth,
        affiliateClicksOverTime,
        eventCounts,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/analytics/admin/export — CSV export of top tools usage
router.get("/admin/export", async (req, res, next) => {
  try {
    const { startDate, endDate } = resolveDateRange(req.query);
    const rows = await UsageLog.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: "$toolSlug",
          categorySlug: { $first: "$categorySlug" },
          totalRuns: { $sum: 1 },
          errorRuns: {
            $sum: { $cond: [{ $eq: ["$status", "error"] }, 1, 0] },
          },
        },
      },
      { $sort: { totalRuns: -1 } },
      { $limit: 2000 },
      {
        $project: {
          _id: 0,
          toolSlug: "$_id",
          categorySlug: 1,
          totalRuns: 1,
          errorRuns: 1,
        },
      },
    ]);

    const csv = toCsv(rows, [
      { key: "toolSlug", label: "ToolSlug" },
      { key: "categorySlug", label: "CategorySlug" },
      { key: "totalRuns", label: "TotalRuns" },
      { key: "errorRuns", label: "ErrorRuns" },
    ]);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="analytics-usage.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    return next(err);
  }
});

export default router;