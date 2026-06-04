const express = require("express");
const { body, validationResult } = require("express-validator");
const pool = require("../db/pool");
const { authenticate, authorize } = require("../middleware/auth");
const { validationErrors } = require("../utils/responses");
const { logFromRequest } = require("../services/activityLog");

const router = express.Router();

function formatMaintenance(row) {
  return {
    id: row.id,
    extinguisherId: row.extinguisher_id,
    serialNumber: row.serial_number,
    location: row.location,
    actionTaken: row.action_taken,
    maintenanceDate: row.maintenance_date,
    issuesIdentified: row.issues_identified,
    notes: row.notes,
    inspectorId: row.inspector_id,
    createdAt: row.created_at,
  };
}

router.use(authenticate);

router.get("/", authorize("admin", "inspector"), async (req, res, next) => {
  try {
    const { extinguisherId } = req.query;
    let query = `
      SELECT m.*, e.serial_number, e.location
      FROM maintenance_logs m
      JOIN fire_extinguishers e ON e.id = m.extinguisher_id
      WHERE 1=1`;
    const params = [];
    if (extinguisherId) {
      params.push(extinguisherId);
      query += ` AND m.extinguisher_id = $${params.length}`;
    }
    query += " ORDER BY m.maintenance_date DESC";
    const result = await pool.query(query, params);
    res.json(result.rows.map(formatMaintenance));
  } catch (err) {
    next(err);
  }
});

router.post(
  "/",
  authorize("admin", "inspector"),
  [
    body("extinguisherId").isUUID(),
    body("actionTaken").trim().notEmpty(),
    body("maintenanceDate").isISO8601(),
    body("issuesIdentified").optional(),
    body("notes").optional(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return validationErrors(res, errors);
      }

      const { extinguisherId, actionTaken, maintenanceDate, issuesIdentified, notes } = req.body;

      const ext = await pool.query("SELECT id FROM fire_extinguishers WHERE id = $1", [
        extinguisherId,
      ]);
      if (ext.rows.length === 0) {
        return res.status(404).json({ message: "Fire extinguisher not found." });
      }

      const result = await pool.query(
        `INSERT INTO maintenance_logs
         (extinguisher_id, action_taken, maintenance_date, issues_identified, notes, inspector_id)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [extinguisherId, actionTaken, maintenanceDate, issuesIdentified || null, notes || null, req.userId]
      );

      await pool.query(
        `UPDATE fire_extinguishers SET status = 'Under Maintenance', updated_at = NOW() WHERE id = $1`,
        [extinguisherId]
      );

      const joined = await pool.query(
        `SELECT m.*, e.serial_number, e.location FROM maintenance_logs m
         JOIN fire_extinguishers e ON e.id = m.extinguisher_id WHERE m.id = $1`,
        [result.rows[0].id]
      );
      const log = formatMaintenance(joined.rows[0]);
      await logFromRequest(req, {
        action: "create",
        category: "maintenance",
        message: `Logged maintenance on ${log.serialNumber}: ${actionTaken}`,
        targetType: "maintenance",
        targetId: log.id,
        metadata: { serialNumber: log.serialNumber, actionTaken },
      });
      res.status(201).json(log);
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
