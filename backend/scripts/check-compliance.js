const pool = require("../src/db/pool");

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const expired = await pool.query(
    `SELECT serial_number, expiry_date, status FROM fire_extinguishers
     WHERE expiry_date < $1 OR status = 'Expired'
     ORDER BY expiry_date`,
    [today]
  );
  console.log({ today, expiredCount: expired.rows.length, expired: expired.rows });
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
