const express = require("express");
const pool = require("../db/pool");
const { authenticate } = require("../middleware/auth");
const { validateUuidParams } = require("../middleware/validateParams");

const router = express.Router();

function formatNotification(row) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    message: row.message,
    type: row.type,
    read: row.read,
    createdAt: row.created_at,
  };
}

router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [req.userId]
    );
    res.json(result.rows.map(formatNotification));
  } catch (err) {
    next(err);
  }
});

router.get("/unread-count", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*)::int AS count FROM notifications WHERE user_id = $1 AND read = FALSE`,
      [req.userId]
    );
    res.json({ count: result.rows[0].count });
  } catch (err) {
    next(err);
  }
});

router.patch("/read-all", async (req, res, next) => {
  try {
    await pool.query(`UPDATE notifications SET read = TRUE WHERE user_id = $1`, [req.userId]);
    res.json({ message: "All notifications marked as read." });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/read", validateUuidParams("id"), async (req, res, next) => {
  try {
    const result = await pool.query(
      `UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2 RETURNING *`,
      [req.params.id, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Notification not found." });
    }
    res.json(formatNotification(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
