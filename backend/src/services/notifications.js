const pool = require("../db/pool");

async function createNotification(userId, title, message, type = "info") {
  if (!userId) return null;
  const result = await pool.query(
    `INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, title, message, type]
  );
  return result.rows[0];
}

async function notifyUsers(userIds, title, message, type = "info") {
  const unique = [...new Set(userIds.filter(Boolean))];
  const results = [];
  for (const id of unique) {
    results.push(await createNotification(id, title, message, type));
  }
  return results;
}

async function notifyRole(role, title, message, type = "info") {
  const result = await pool.query(
    `SELECT id FROM users WHERE role = $1 AND email_verified = TRUE`,
    [role]
  );
  return notifyUsers(
    result.rows.map((r) => r.id),
    title,
    message,
    type
  );
}

async function notifyRoles(roles, title, message, type = "info") {
  const result = await pool.query(
    `SELECT id FROM users WHERE role = ANY($1::text[]) AND email_verified = TRUE`,
    [roles]
  );
  return notifyUsers(
    result.rows.map((r) => r.id),
    title,
    message,
    type
  );
}

module.exports = { createNotification, notifyUsers, notifyRole, notifyRoles };
