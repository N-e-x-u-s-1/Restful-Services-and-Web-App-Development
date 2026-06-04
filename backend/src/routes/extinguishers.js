const express = require("express");
const { body, validationResult } = require("express-validator");
const pool = require("../db/pool");
const { authenticate, authorize } = require("../middleware/auth");
const { validateUuidParams } = require("../middleware/validateParams");
const { validationErrors } = require("../utils/responses");
const { logFromRequest } = require("../services/activityLog");

const router = express.Router();

// Allowed values — must match CHECK constraints in schema.sql
const TYPES = ["Water", "CO2", "Foam", "Dry Chemical"];
const SIZES = ["1.5 lb", "5 lb", "9 lb", "12 lb"];
const STATUSES = ["Active", "Pending Inspection", "Under Maintenance", "Expired", "Decommissioned"];

function formatExtinguisher(row) {
  return {
    id: row.id,
    serialNumber: row.serial_number,
    location: row.location,
    type: row.type,
    size: row.size,
    installationDate: row.installation_date,
    expiryDate: row.expiry_date,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = "SELECT * FROM fire_extinguishers WHERE 1=1";
    const params = [];
    if (status) {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      query += ` AND (serial_number ILIKE $${params.length} OR location ILIKE $${params.length})`;
    }
    query += " ORDER BY created_at DESC";
    const result = await pool.query(query, params);
    res.json(result.rows.map(formatExtinguisher));
  } catch (err) {
    next(err);
  }
});

router.get("/:id", validateUuidParams("id"), async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM fire_extinguishers WHERE id = $1", [
      req.params.id,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Fire extinguisher not found." });
    }
    res.json(formatExtinguisher(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

router.post(
  "/",
  authorize("admin", "inspector"),
  [
    body("serialNumber").trim().notEmpty(),
    body("location").trim().notEmpty(),
    body("type").isIn(TYPES),
    body("size").isIn(SIZES),
    body("installationDate").isISO8601(),
    body("expiryDate").isISO8601(),
    body("status").optional().isIn(STATUSES),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return validationErrors(res, errors);
      }

      const {
        serialNumber,
        location,
        type,
        size,
        installationDate,
        expiryDate,
        status = "Active",
      } = req.body;

      const dup = await pool.query("SELECT id FROM fire_extinguishers WHERE serial_number = $1", [
        serialNumber,
      ]);
      if (dup.rows.length > 0) {
        return res.status(409).json({ message: "Serial number already exists." });
      }

      const result = await pool.query(
        `INSERT INTO fire_extinguishers
         (serial_number, location, type, size, installation_date, expiry_date, status, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [serialNumber, location, type, size, installationDate, expiryDate, status, req.userId]
      );
      const created = formatExtinguisher(result.rows[0]);
      await logFromRequest(req, {
        action: "create",
        category: "extinguisher",
        message: `Registered extinguisher ${serialNumber} at ${location}`,
        targetType: "extinguisher",
        targetId: created.id,
        metadata: { serialNumber, status },
      });
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  "/:id",
  validateUuidParams("id"),
  authorize("admin", "inspector"),
  [
    body("serialNumber").optional().trim().notEmpty(),
    body("location").optional().trim().notEmpty(),
    body("type").optional().isIn(TYPES),
    body("size").optional().isIn(SIZES),
    body("installationDate").optional().isISO8601(),
    body("expiryDate").optional().isISO8601(),
    body("status").optional().isIn(STATUSES),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return validationErrors(res, errors);
      }

      const existing = await pool.query("SELECT * FROM fire_extinguishers WHERE id = $1", [
        req.params.id,
      ]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ message: "Fire extinguisher not found." });
      }

      const row = existing.rows[0];
      const {
        serialNumber = row.serial_number,
        location = row.location,
        type = row.type,
        size = row.size,
        installationDate = row.installation_date,
        expiryDate = row.expiry_date,
        status = row.status,
      } = req.body;

      const result = await pool.query(
        `UPDATE fire_extinguishers SET
          serial_number = $1, location = $2, type = $3, size = $4,
          installation_date = $5, expiry_date = $6, status = $7, updated_at = NOW()
         WHERE id = $8 RETURNING *`,
        [serialNumber, location, type, size, installationDate, expiryDate, status, req.params.id]
      );
      const updated = formatExtinguisher(result.rows[0]);
      await logFromRequest(req, {
        action: "update",
        category: "extinguisher",
        message: `Updated extinguisher ${serialNumber} (${status})`,
        targetType: "extinguisher",
        targetId: updated.id,
        metadata: { serialNumber, status },
      });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/:id", validateUuidParams("id"), authorize("admin"), async (req, res, next) => {
  try {
    const result = await pool.query(
      "DELETE FROM fire_extinguishers WHERE id = $1 RETURNING serial_number, location",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Fire extinguisher not found." });
    }
    const row = result.rows[0];
    await logFromRequest(req, {
      action: "delete",
      category: "extinguisher",
      message: `Deleted extinguisher ${row.serial_number} from ${row.location}`,
      targetType: "extinguisher",
      targetId: req.params.id,
      metadata: { serialNumber: row.serial_number },
    });
    res.json({ message: "Fire extinguisher deleted." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
