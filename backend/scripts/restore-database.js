/**
 * Restore FSM database from database/fsm_db_backup.sql using psql.
 * WARNING: This targets the database in backend/.env — use on dev copies only.
 *
 * Usage: npm run db:restore
 */
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const BACKUP = path.join(__dirname, "../../database/fsm_db_backup.sql");

function main() {
  if (!fs.existsSync(BACKUP)) {
    console.error(`Backup not found: ${BACKUP}`);
    console.error("Run: npm run db:export");
    process.exit(1);
  }

  const cfg = {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || "5432",
    database: process.env.DB_NAME || "fsm_db",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
  };

  console.log(`Restoring ${BACKUP} into ${cfg.database} ...`);

  const result = spawnSync(
    "psql",
    ["-h", cfg.host, "-p", String(cfg.port), "-U", cfg.user, "-d", cfg.database, "-f", BACKUP],
    { env: { ...process.env, PGPASSWORD: cfg.password }, encoding: "utf8" }
  );

  if (result.status !== 0) {
    console.error(result.stderr || "psql restore failed.");
    process.exit(1);
  }
  console.log("Restore finished.");
}

main();
