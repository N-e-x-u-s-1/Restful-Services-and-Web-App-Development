const express = require("express");
const fs = require("fs");
const pool = require("../db/pool");
const { authenticate, authorize } = require("../middleware/auth");
const { formatRow, LOG_FILE } = require("../services/activityLog");

const router = express.Router();

router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || "100", 10), 500);
    const category = req.query.category;
    let query = "SELECT * FROM activity_logs WHERE 1=1";
    const params = [];

    if (category && category !== "all") {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }

    params.push(limit);
    query += ` ORDER BY created_at DESC LIMIT $${params.length}`;

    const result = await pool.query(query, params);
    res.json(result.rows.map(formatRow));
  } catch (err) {
    next(err);
  }
});

router.get("/export", authorize("admin", "inspector"), async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 1000"
    );
    const lines = result.rows.map((row) => {
      const e = formatRow(row);
      return [
        new Date(e.createdAt).toISOString(),
        e.userName,
        e.userRole,
        e.category,
        e.action,
        e.message,
      ].join(" | ");
    });
    const body = [
      "# FSM Activity Log Export",
      `# Generated: ${new Date().toISOString()}`,
      `# Entries: ${lines.length}`,
      "",
      ...lines,
    ].join("\n");

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="fsm-activity-log-${new Date().toISOString().slice(0, 10)}.txt"`
    );
    res.send(body);
  } catch (err) {
    next(err);
  }
});

router.get("/file", authorize("admin"), (_req, res) => {
  if (!fs.existsSync(LOG_FILE)) {
    return res.status(404).json({ message: "Activity log file not created yet." });
  }
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.sendFile(LOG_FILE);
});

module.exports = router;
