const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const DB_STATES = { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" };

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    service: "GLOBAL TECH TOOLS API",
    database: DB_STATES[mongoose.connection.readyState] || "unknown",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;