const express = require("express");
const PDFDocument = require("pdfkit");
const { Parser } = require("json2csv");
const pool = require("../db/pool");
const { authenticate, authorize } = require("../middleware/auth");
const { logFromRequest } = require("../services/activityLog");

const router = express.Router();

router.use(authenticate);

async function getInventoryStats(period) {
  const total = await pool.query("SELECT COUNT(*)::int AS count FROM fire_extinguishers");
  let dateFilter = "";
  if (period === "daily") {
    dateFilter = "AND created_at >= CURRENT_DATE";
  } else if (period === "monthly") {
    dateFilter = "AND created_at >= date_trunc('month', CURRENT_DATE)";
  } else if (period === "yearly") {
    dateFilter = "AND created_at >= date_trunc('year', CURRENT_DATE)";
  }
  const added = await pool.query(
    `SELECT COUNT(*)::int AS count FROM fire_extinguishers WHERE 1=1 ${dateFilter}`
  );
  const byStatus = await pool.query(
    "SELECT status, COUNT(*)::int AS count FROM fire_extinguishers GROUP BY status"
  );
  const byType = await pool.query(
    "SELECT type, COUNT(*)::int AS count FROM fire_extinguishers GROUP BY type"
  );
  return {
    total: total.rows[0].count,
    addedInPeriod: added.rows[0].count,
    period: period || "all",
    byStatus: byStatus.rows,
    byType: byType.rows,
  };
}

router.get("/inventory", authorize("admin", "inspector"), async (req, res, next) => {
  try {
    const period = req.query.period;
    res.json(await getInventoryStats(period));
  } catch (err) {
    next(err);
  }
});

router.get("/inspections", authorize("admin", "inspector"), async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const pending = await pool.query(
      "SELECT COUNT(*)::int AS count FROM inspections WHERE status = 'Pending'"
    );
    const completed = await pool.query(
      "SELECT COUNT(*)::int AS count FROM inspections WHERE status = 'Completed'"
    );
    const overdue = await pool.query(
      `SELECT COUNT(*)::int AS count FROM inspections
       WHERE status = 'Pending' AND scheduled_date < $1`,
      [today]
    );
    const list = await pool.query(
      `SELECT i.*, e.serial_number, e.location FROM inspections i
       JOIN fire_extinguishers e ON e.id = i.extinguisher_id
       ORDER BY i.scheduled_date DESC LIMIT 50`
    );
    res.json({
      pending: pending.rows[0].count,
      completed: completed.rows[0].count,
      overdue: overdue.rows[0].count,
      recent: list.rows,
    });
  } catch (err) {
    next(err);
  }
});

/** Expired only: past expiry_date or status Expired (same filter as compliance export). */
async function fetchExpiredExtinguishers() {
  const today = new Date().toISOString().slice(0, 10);
  const result = await pool.query(
    `SELECT serial_number, location, type, size, expiry_date, status
     FROM fire_extinguishers
     WHERE expiry_date < $1 OR status = 'Expired'
     ORDER BY expiry_date ASC, serial_number ASC`,
    [today]
  );
  return result.rows;
}

function mapComplianceExportRow(row) {
  return {
    serial_number: row.serial_number,
    location: row.location,
    type: row.type,
    size: row.size,
    expiry_date: row.expiry_date,
    status: row.status,
  };
}

/**
 * Compliance report — expired extinguishers only (live from inventory).
 */
router.get("/compliance", authorize("admin", "inspector"), async (req, res, next) => {
  try {
    const expired = await fetchExpiredExtinguishers();
    res.json({
      expiredCount: expired.length,
      expired: expired.map((row) => ({
        serialNumber: row.serial_number,
        location: row.location,
        type: row.type,
        size: row.size,
        expiryDate: row.expiry_date,
        status: row.status,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/maintenance", authorize("admin", "inspector"), async (req, res, next) => {
  try {
    const history = await pool.query(
      `SELECT m.*, e.serial_number, e.location FROM maintenance_logs m
       JOIN fire_extinguishers e ON e.id = m.extinguisher_id
       ORDER BY m.maintenance_date DESC LIMIT 100`
    );
    const frequency = await pool.query(
      `SELECT e.serial_number, COUNT(m.id)::int AS maintenance_count
       FROM fire_extinguishers e
       LEFT JOIN maintenance_logs m ON m.extinguisher_id = e.id
       GROUP BY e.id, e.serial_number
       ORDER BY maintenance_count DESC`
    );
    res.json({
      recent: history.rows,
      frequency: frequency.rows,
      totalLogs: history.rows.length,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/dashboard", async (req, res, next) => {
  try {
    const [inventory, inspections, compliance, maintenance] = await Promise.all([
      getInventoryStats(),
      pool.query("SELECT status, COUNT(*)::int AS count FROM inspections GROUP BY status"),
      pool.query(
        `SELECT COUNT(*)::int AS expired FROM fire_extinguishers
         WHERE expiry_date < CURRENT_DATE OR status = 'Expired'`
      ),
      pool.query("SELECT COUNT(*)::int AS count FROM maintenance_logs"),
    ]);
    res.json({
      inventory,
      inspectionsByStatus: inspections.rows,
      expiredExtinguishers: compliance.rows[0].expired,
      maintenanceLogs: maintenance.rows[0].count,
    });
  } catch (err) {
    next(err);
  }
});

function rowsToCsv(rows, fields) {
  const parser = new Parser({ fields });
  return parser.parse(rows);
}

router.get("/export/:type/:format", authorize("admin", "inspector"), async (req, res, next) => {
  try {
    const { type, format } = req.params;
    let title = "FSM Report";
    let rows = [];
    let fields = [];

    if (type === "inventory") {
      title = "Inventory Report";
      const data = await pool.query("SELECT serial_number, location, type, size, status, expiry_date FROM fire_extinguishers ORDER BY serial_number");
      rows = data.rows.map((r) => ({
        serial_number: r.serial_number,
        location: r.location,
        type: r.type,
        size: r.size,
        status: r.status,
        expiry_date: r.expiry_date,
      }));
      fields = Object.keys(rows[0] || { serial_number: "", location: "", type: "", size: "", status: "", expiry_date: "" });
    } else if (type === "inspections") {
      title = "Inspection Report";
      const data = await pool.query(
        `SELECT e.serial_number, e.location, i.scheduled_date, i.scheduled_time, i.status
         FROM inspections i JOIN fire_extinguishers e ON e.id = i.extinguisher_id`
      );
      rows = data.rows;
      fields = ["serial_number", "location", "scheduled_date", "scheduled_time", "status"];
    } else if (type === "compliance") {
      title = "Compliance Report (Expired Extinguishers)";
      rows = (await fetchExpiredExtinguishers()).map(mapComplianceExportRow);
      fields = ["serial_number", "location", "type", "size", "expiry_date", "status"];
    } else if (type === "maintenance") {
      title = "Maintenance Report";
      const data = await pool.query(
        `SELECT e.serial_number, m.action_taken, m.maintenance_date, m.issues_identified, m.notes
         FROM maintenance_logs m JOIN fire_extinguishers e ON e.id = m.extinguisher_id`
      );
      rows = data.rows;
      fields = ["serial_number", "action_taken", "maintenance_date", "issues_identified", "notes"];
    } else {
      return res.status(400).json({ message: "Invalid report type." });
    }

    await logFromRequest(req, {
      action: "export",
      category: "report",
      message: `Exported ${type} report as ${format.toUpperCase()}`,
      targetType: "report",
      targetId: type,
      metadata: { format, rowCount: rows.length },
    });

    if (format === "csv") {
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${type}-report.csv"`);
      return res.send(rowsToCsv(rows, fields));
    }

    if (format === "pdf") {
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${type}-report.pdf"`);
      const doc = new PDFDocument({ margin: 50 });
      doc.pipe(res);
      doc.fontSize(18).text(`TZW LTD - ${title}`, { align: "center" });
      doc.moveDown();
      doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`);
      doc.moveDown();
      rows.forEach((row, i) => {
        doc.fontSize(9).text(`${i + 1}. ${JSON.stringify(row)}`);
        doc.moveDown(0.3);
      });
      if (rows.length === 0) doc.text("No data available.");
      doc.end();
      return;
    }

    res.status(400).json({ message: "Format must be csv or pdf." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
