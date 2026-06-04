/**
 * Audit trail: writes each action to activity_logs (PostgreSQL) and backend/logs/activity.log.
 */
const fs = require("fs");
const path = require("path");
const pool = require("../db/pool");

const LOG_DIR = path.join(__dirname, "../../logs");
const LOG_FILE = path.join(LOG_DIR, "activity.log");

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function appendToFile(entry) {
  try {
    ensureLogDir();
    const line = [
      entry.createdAt || new Date().toISOString(),
      entry.userName || "System",
      entry.userRole || "system",
      entry.category,
      entry.action,
      entry.message,
    ].join(" | ");
    fs.appendFileSync(LOG_FILE, `${line}\n`, "utf8");
  } catch (err) {
    console.error("Activity file log failed:", err.message);
  }
}

function formatRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    userRole: row.user_role,
    action: row.action,
    category: row.category,
    message: row.message,
    targetType: row.target_type,
    targetId: row.target_id,
    metadata: row.metadata,
    createdAt: row.created_at,
  };
}

/**
 * Persist an activity entry to PostgreSQL and backend/logs/activity.log
 */
async function recordActivity({
  userId = null,
  userName = "System",
  userRole = "system",
  action,
  category,
  message,
  targetType = null,
  targetId = null,
  metadata = null,
}) {
  const createdAt = new Date().toISOString();
  const result = await pool.query(
    `INSERT INTO activity_logs
     (user_id, user_name, user_role, action, category, message, target_type, target_id, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [
      userId,
      userName,
      userRole,
      action,
      category,
      message,
      targetType,
      targetId,
      metadata ? JSON.stringify(metadata) : null,
    ]
  );
  const entry = formatRow(result.rows[0]);
  appendToFile({ ...entry, createdAt: entry.createdAt || createdAt });
  return entry;
}

async function resolveActor(req) {
  if (req.user?.name) {
    return { userId: req.userId, userName: req.user.name, userRole: req.userRole || req.user.role };
  }
  if (req.userId) {
    const r = await pool.query(
      "SELECT first_name, last_name, role FROM users WHERE id = $1",
      [req.userId]
    );
    if (r.rows[0]) {
      return {
        userId: req.userId,
        userName: `${r.rows[0].first_name} ${r.rows[0].last_name}`.trim(),
        userRole: r.rows[0].role,
      };
    }
  }
  return { userId: req.userId || null, userName: "Unknown", userRole: req.userRole || "user" };
}

async function logFromRequest(req, data) {
  const actor = await resolveActor(req);
  return recordActivity({ ...actor, ...data });
}

module.exports = {
  recordActivity,
  logFromRequest,
  formatRow,
  LOG_FILE,
};
