/**
 * Seeds demo users, extinguishers (all statuses), sample inspection/maintenance,
 * and activity log rows. Safe to re-run: upserts by serial_number.
 */
const bcrypt = require("bcryptjs");
const pool = require("./pool");
require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });

/**
 * Demo inventory covering every extinguisher status and varied expiry dates
 * so compliance (expired) and inventory reports show realistic data.
 */
const EXTINGUISHERS = [
  // --- Active (in service, expiry in the future) ---
  ["FE-2024-001", "Building A - Floor 1", "Water", "5 lb", "2023-01-15", "2027-01-15", "Active"],
  ["FE-2024-002", "Building A - Floor 2", "CO2", "9 lb", "2023-03-20", "2027-03-20", "Active"],
  ["FE-2024-101", "Building C - Lobby", "Water", "5 lb", "2024-02-01", "2028-02-01", "Active"],
  ["FE-2024-102", "Data Center - Server Room", "CO2", "9 lb", "2024-05-10", "2028-05-10", "Active"],
  ["FE-2024-103", "West Wing - Stairwell", "Dry Chemical", "5 lb", "2024-08-01", "2028-08-01", "Active"],
  // Expiring within 30 days (inventory variety — not used by compliance report)
  ["FE-2024-601", "Conference Room 3A", "Water", "5 lb", "2024-06-01", "2026-06-20", "Active"],
  ["FE-2024-602", "HR Office", "CO2", "5 lb", "2024-06-05", "2026-06-28", "Active"],

  // --- Pending Inspection ---
  ["FE-2024-004", "Parking Garage - Level P1", "Dry Chemical", "1.5 lb", "2024-01-05", "2027-01-05", "Pending Inspection"],
  ["FE-2024-201", "Cafeteria", "Foam", "12 lb", "2023-08-01", "2027-08-01", "Pending Inspection"],
  ["FE-2024-202", "East Wing - Corridor", "Dry Chemical", "5 lb", "2023-11-15", "2027-11-15", "Pending Inspection"],

  // --- Under Maintenance ---
  ["FE-2024-301", "Loading Dock", "Water", "5 lb", "2023-04-01", "2027-04-01", "Under Maintenance"],
  ["FE-2024-302", "Main Reception", "Foam", "5 lb", "2022-09-01", "2026-09-01", "Under Maintenance"],
  ["FE-2024-303", "Generator Room", "CO2", "9 lb", "2023-07-12", "2027-07-12", "Under Maintenance"],

  // --- Expired ---
  ["FE-2024-003", "Warehouse B", "Foam", "12 lb", "2022-06-10", "2024-06-10", "Expired"],
  ["FE-2024-401", "Old Storage - Bay 7", "Dry Chemical", "9 lb", "2020-01-01", "2024-01-01", "Expired"],
  ["FE-2024-402", "Basement B1", "Water", "5 lb", "2019-06-01", "2023-06-01", "Expired"],
  ["FE-2024-403", "North Parking - Booth", "CO2", "5 lb", "2021-03-15", "2025-03-15", "Expired"],

  // --- Decommissioned ---
  ["FE-2024-501", "Retired - Unit A (stored)", "CO2", "9 lb", "2015-01-01", "2020-01-01", "Decommissioned"],
  ["FE-2024-502", "Demolished Wing - Archive", "Dry Chemical", "12 lb", "2016-03-01", "2021-03-01", "Decommissioned"],
  ["FE-2024-503", "Scrapped Fleet Vehicle #12", "Foam", "1.5 lb", "2014-11-01", "2019-11-01", "Decommissioned"],
];

async function seed() {
  const adminEmail = "admin@tzw.ltd";
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [adminEmail]);
  if (existing.rows.length === 0) {
    const hash = await bcrypt.hash("Admin@123", 12);
    await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, email_verified)
       VALUES ($1, $2, $3, $4, 'admin', TRUE)`,
      ["System", "Admin", adminEmail, hash]
    );
    console.log("Admin user created: admin@tzw.ltd / Admin@123");
  }

  const inspectorEmail = "inspector@tzw.ltd";
  const insp = await pool.query("SELECT id FROM users WHERE email = $1", [inspectorEmail]);
  if (insp.rows.length === 0) {
    const hash = await bcrypt.hash("Inspector@123", 12);
    await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role, email_verified)
       VALUES ($1, $2, $3, $4, 'inspector', TRUE)`,
      ["Jane", "Inspector", inspectorEmail, hash]
    );
    console.log("Inspector created: inspector@tzw.ltd / Inspector@123");
  }

  const admin = await pool.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  const inspector = await pool.query("SELECT id FROM users WHERE role = 'inspector' LIMIT 1");
  const createdBy = admin.rows[0]?.id || null;
  const inspectorId = inspector.rows[0]?.id || null;

  let inserted = 0;
  let updated = 0;
  for (const s of EXTINGUISHERS) {
    const result = await pool.query(
      `INSERT INTO fire_extinguishers (serial_number, location, type, size, installation_date, expiry_date, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (serial_number) DO UPDATE SET
         location = EXCLUDED.location,
         type = EXCLUDED.type,
         size = EXCLUDED.size,
         installation_date = EXCLUDED.installation_date,
         expiry_date = EXCLUDED.expiry_date,
         status = EXCLUDED.status,
         updated_at = NOW()
       RETURNING (xmax = 0) AS inserted`,
      [...s, createdBy]
    );
    if (result.rows[0]?.inserted) inserted += 1;
    else updated += 1;
  }
  console.log(`Fire extinguishers: ${inserted} new, ${updated} updated (${EXTINGUISHERS.length} total in catalog).`);

  // Sample inspections (skip if already seeded for a unit)
  const pendingUnit = await pool.query(
    "SELECT id FROM fire_extinguishers WHERE serial_number = 'FE-2024-201' LIMIT 1"
  );
  if (pendingUnit.rows[0] && inspectorId) {
    const hasInspection = await pool.query(
      "SELECT id FROM inspections WHERE extinguisher_id = $1 LIMIT 1",
      [pendingUnit.rows[0].id]
    );
    if (hasInspection.rows.length === 0) {
      await pool.query(
        `INSERT INTO inspections (extinguisher_id, scheduled_date, scheduled_time, status, scheduled_by, inspector_id)
         VALUES ($1, CURRENT_DATE + 7, '09:00', 'Pending', $2, $3)`,
        [pendingUnit.rows[0].id, createdBy, inspectorId]
      );
      console.log("Sample pending inspection seeded for FE-2024-201.");
    }
  }

  // Sample maintenance log
  const maintUnit = await pool.query(
    "SELECT id FROM fire_extinguishers WHERE serial_number = 'FE-2024-301' LIMIT 1"
  );
  if (maintUnit.rows[0] && inspectorId) {
    const hasLog = await pool.query(
      "SELECT id FROM maintenance_logs WHERE extinguisher_id = $1 LIMIT 1",
      [maintUnit.rows[0].id]
    );
    if (hasLog.rows.length === 0) {
      await pool.query(
        `INSERT INTO maintenance_logs (extinguisher_id, action_taken, maintenance_date, issues_identified, notes, inspector_id)
         VALUES ($1, 'Pressure check', CURRENT_DATE - 3, 'Low gauge reading', 'Recharge scheduled next week.', $2)`,
        [maintUnit.rows[0].id, inspectorId]
      );
      console.log("Sample maintenance log seeded for FE-2024-301.");
    }
  }

  const byStatus = await pool.query(
    "SELECT status, COUNT(*)::int AS count FROM fire_extinguishers GROUP BY status ORDER BY status"
  );
  console.log("Inventory by status:", byStatus.rows);

  const activityCount = await pool.query("SELECT COUNT(*)::int AS count FROM activity_logs");
  if (parseInt(activityCount.rows[0].count, 10) === 0 && createdBy) {
    const { recordActivity } = require("../services/activityLog");
    await recordActivity({
      userId: createdBy,
      userName: "System Admin",
      userRole: "admin",
      action: "seed",
      category: "system",
      message: "Database seeded with sample extinguishers and users",
    });
    if (inspectorId) {
      await recordActivity({
        userId: inspectorId,
        userName: "Jane Inspector",
        userRole: "inspector",
        action: "create",
        category: "maintenance",
        message: "Sample: logged maintenance on FE-2024-301",
        targetType: "extinguisher",
        metadata: { serialNumber: "FE-2024-301" },
      });
    }
    console.log("Sample activity log entries created.");
  }

  await pool.end();
  console.log("Seed complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
