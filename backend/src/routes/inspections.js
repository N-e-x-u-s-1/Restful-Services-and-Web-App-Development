const express = require("express");
const { body, validationResult } = require("express-validator");
const pool = require("../db/pool");
const { authenticate, authorize } = require("../middleware/auth");
const { validateUuidParams } = require("../middleware/validateParams");
const { validationErrors } = require("../utils/responses");
const { sendInspectionNotification } = require("../services/email");
const { notifyRoles, createNotification } = require("../services/notifications");
const { logFromRequest } = require("../services/activityLog");

const router = express.Router();

function formatInspection(row) {
  return {
    id: row.id,
    extinguisherId: row.extinguisher_id,
    serialNumber: row.serial_number,
    location: row.location,
    scheduledDate: row.scheduled_date,
    scheduledTime: row.scheduled_time,
    status: row.status,
    resultNotes: row.result_notes,
    completedAt: row.completed_at,
    scheduledBy: row.scheduled_by,
    inspectorId: row.inspector_id,
    createdAt: row.created_at,
  };
}

router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT i.*, e.serial_number, e.location
      FROM inspections i
      JOIN fire_extinguishers e ON e.id = i.extinguisher_id
      WHERE 1=1`;
    const params = [];
    if (status) {
      params.push(status);
      query += ` AND i.status = $${params.length}`;
    }
    query += " ORDER BY i.scheduled_date ASC, i.scheduled_time ASC";
    const result = await pool.query(query, params);
    res.json(result.rows.map(formatInspection));
  } catch (err) {
    next(err);
  }
});

router.post(
  "/",
  [
    body("extinguisherId").isUUID(),
    body("scheduledDate").isISO8601(),
    body("scheduledTime").matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return validationErrors(res, errors);
      }

      const { extinguisherId, scheduledDate, scheduledTime, inspectorId } = req.body;

      const ext = await pool.query("SELECT * FROM fire_extinguishers WHERE id = $1", [
        extinguisherId,
      ]);
      if (ext.rows.length === 0) {
        return res.status(404).json({ message: "Fire extinguisher not found." });
      }

      const result = await pool.query(
        `INSERT INTO inspections (extinguisher_id, scheduled_date, scheduled_time, scheduled_by, inspector_id)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [extinguisherId, scheduledDate, scheduledTime, req.userId, inspectorId || null]
      );

      // Unit stays in "Pending Inspection" until an inspector marks the job complete
      await pool.query(
        `UPDATE fire_extinguishers SET status = 'Pending Inspection', updated_at = NOW() WHERE id = $1`,
        [extinguisherId]
      );

      const inspectors = await pool.query(
        "SELECT email FROM users WHERE role IN ('inspector', 'admin') AND email_verified = TRUE"
      );
      for (const insp of inspectors.rows) {
        try {
          await sendInspectionNotification(insp.email, {
            serialNumber: ext.rows[0].serial_number,
            location: ext.rows[0].location,
            scheduledDate,
            scheduledTime,
          });
        } catch (emailErr) {
          console.error("Inspection email failed:", emailErr.message);
        }
      }

      await notifyRoles(["inspector", "admin"], "Inspection scheduled", `Inspection for ${ext.rows[0].serial_number} at ${ext.rows[0].location} on ${scheduledDate} ${scheduledTime}.`, "inspection");
      await createNotification(req.userId, "Inspection scheduled", `You scheduled an inspection for ${ext.rows[0].serial_number}.`, "success");

      const joined = await pool.query(
        `SELECT i.*, e.serial_number, e.location FROM inspections i
         JOIN fire_extinguishers e ON e.id = i.extinguisher_id WHERE i.id = $1`,
        [result.rows[0].id]
      );
      const inspection = formatInspection(joined.rows[0]);
      await logFromRequest(req, {
        action: "schedule",
        category: "inspection",
        message: `Scheduled inspection for ${ext.rows[0].serial_number} on ${scheduledDate} ${scheduledTime}`,
        targetType: "inspection",
        targetId: inspection.id,
        metadata: { serialNumber: ext.rows[0].serial_number },
      });
      res.status(201).json(inspection);
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/:id/complete",
  validateUuidParams("id"),
  authorize("admin", "inspector"),
  [body("resultNotes").optional().trim()],
  async (req, res, next) => {
    try {
      const { resultNotes } = req.body;
      const result = await pool.query(
        `UPDATE inspections SET
          status = 'Completed', result_notes = $1, completed_at = NOW(),
          inspector_id = $2, updated_at = NOW()
         WHERE id = $3 RETURNING *`,
        [resultNotes || null, req.userId, req.params.id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Inspection not found." });
      }

      const insp = result.rows[0];
      // Return extinguisher to Active after a successful inspection
      await pool.query(
        `UPDATE fire_extinguishers SET status = 'Active', updated_at = NOW() WHERE id = $1`,
        [insp.extinguisher_id]
      );

      const joined = await pool.query(
        `SELECT i.*, e.serial_number, e.location FROM inspections i
         JOIN fire_extinguishers e ON e.id = i.extinguisher_id WHERE i.id = $1`,
        [req.params.id]
      );
      const completed = formatInspection(joined.rows[0]);
      await logFromRequest(req, {
        action: "complete",
        category: "inspection",
        message: `Completed inspection for ${completed.serialNumber}`,
        targetType: "inspection",
        targetId: completed.id,
        metadata: { serialNumber: completed.serialNumber },
      });
      res.json(completed);
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/:id", validateUuidParams("id"), authorize("admin", "inspector"), async (req, res, next) => {
  try {
    const result = await pool.query(
      "UPDATE inspections SET status = 'Cancelled', updated_at = NOW() WHERE id = $1 RETURNING id",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Inspection not found." });
    }
    await logFromRequest(req, {
      action: "cancel",
      category: "inspection",
      message: `Cancelled inspection ${req.params.id}`,
      targetType: "inspection",
      targetId: req.params.id,
    });
    res.json({ message: "Inspection cancelled." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
