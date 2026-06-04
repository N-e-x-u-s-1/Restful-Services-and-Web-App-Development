/**
 * Export FSM PostgreSQL database to a .sql file (schema + data).
 * Uses pg_dump when available; otherwise builds SQL via the Node pg client.
 *
 * Usage: npm run db:export
 * Output: database/fsm_db_backup.sql (project root)
 */
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const OUT_DIR = path.join(__dirname, "../../database");
const OUT_FILE = path.join(OUT_DIR, "fsm_db_backup.sql");

const TABLES_ORDER = [
  "users",
  "fire_extinguishers",
  "inspections",
  "maintenance_logs",
  "notifications",
  "activity_logs",
];

function envConfig() {
  return {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || "5432",
    database: process.env.DB_NAME || "fsm_db",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
  };
}

function tryPgDump() {
  const cfg = envConfig();
  const args = [
    "-h",
    cfg.host,
    "-p",
    String(cfg.port),
    "-U",
    cfg.user,
    "-d",
    cfg.database,
    "--no-owner",
    "--no-acl",
    "-f",
    OUT_FILE,
  ];
  const result = spawnSync("pg_dump", args, {
    env: { ...process.env, PGPASSWORD: cfg.password },
    encoding: "utf8",
  });
  if (result.status === 0) return true;
  if (result.stderr) console.warn("pg_dump:", result.stderr.trim());
  return false;
}

/** Fallback when pg_dump is not installed — plain SQL INSERT export */
async function exportViaNode() {
  const pool = require("../src/db/pool");
  const lines = [
    "-- FSM database export (Node fallback)",
    `-- Generated: ${new Date().toISOString()}`,
    `-- Database: ${process.env.DB_NAME || "fsm_db"}`,
    "",
    "BEGIN;",
  ];

  for (const table of TABLES_ORDER) {
    const { rows } = await pool.query(`SELECT * FROM ${table} ORDER BY created_at`);
    if (rows.length === 0) continue;
    lines.push("", `-- Table: ${table} (${rows.length} rows)`);
    const cols = Object.keys(rows[0]);
    for (const row of rows) {
      const values = cols.map((c) => {
        const v = row[c];
        if (v === null) return "NULL";
        if (v instanceof Date) return `'${v.toISOString()}'`;
        if (typeof v === "object") return `'${JSON.stringify(v).replace(/'/g, "''")}'`;
        if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
        if (typeof v === "number") return String(v);
        return `'${String(v).replace(/'/g, "''")}'`;
      });
      lines.push(
        `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${values.join(", ")}) ON CONFLICT DO NOTHING;`
      );
    }
  }

  lines.push("", "COMMIT;", "");
  fs.writeFileSync(OUT_FILE, lines.join("\n"), "utf8");
  await pool.end();
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  console.log(`Exporting database to ${OUT_FILE} ...`);

  if (tryPgDump()) {
    console.log("Export complete (pg_dump).");
    return;
  }

  console.log("pg_dump unavailable or failed — using Node SQL export.");
  const schemaPath = path.join(__dirname, "../src/db/schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf8");
  fs.writeFileSync(
    OUT_FILE,
    [
      `-- FSM schema + data export`,
      `-- Generated: ${new Date().toISOString()}`,
      "",
      schema,
      "",
    ].join("\n"),
    "utf8"
  );
  await exportViaNode();
  console.log("Export complete (Node fallback).");
}

main().catch((err) => {
  console.error("Export failed:", err.message);
  process.exit(1);
});
