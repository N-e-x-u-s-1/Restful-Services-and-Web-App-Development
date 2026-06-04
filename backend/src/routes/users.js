const express = require("express");
const bcrypt = require("bcryptjs");
const { body, validationResult } = require("express-validator");
const pool = require("../db/pool");
const { formatUser } = require("../utils/user");
const { authenticate, authorize, attachUser } = require("../middleware/auth");
const { validateUuidParams } = require("../middleware/validateParams");
const { validationErrors } = require("../utils/responses");
const { logFromRequest } = require("../services/activityLog");

const router = express.Router();

router.use(authenticate);

router.get("/profile", attachUser, (req, res) => {
  res.json(req.user);
});

router.patch(
  "/profile",
  attachUser,
  [
    body("firstName").optional().trim().notEmpty(),
    body("lastName").optional().trim().notEmpty(),
    body("email").optional().isEmail().normalizeEmail(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return validationErrors(res, errors);
      }

      const { firstName, lastName, email } = req.body;
      if (email && email !== req.user.email) {
        const dup = await pool.query("SELECT id FROM users WHERE email = $1 AND id != $2", [
          email,
          req.userId,
        ]);
        if (dup.rows.length > 0) {
          return res.status(409).json({ message: "Email already in use." });
        }
      }

      const result = await pool.query(
        `UPDATE users SET
          first_name = COALESCE($1, first_name),
          last_name = COALESCE($2, last_name),
          email = COALESCE($3, email),
          updated_at = NOW()
         WHERE id = $4 RETURNING *`,
        [firstName || null, lastName || null, email || null, req.userId]
      );
      const updated = formatUser(result.rows[0]);
      await logFromRequest(req, {
        action: "update",
        category: "profile",
        message: `${updated.name} updated their profile`,
        targetType: "user",
        targetId: updated.id,
      });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/change-password",
  attachUser,
  [
    body("currentPassword").notEmpty(),
    body("newPassword").isLength({ min: 8 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return validationErrors(res, errors);
      }

      const { currentPassword, newPassword } = req.body;
      const result = await pool.query("SELECT password_hash FROM users WHERE id = $1", [
        req.userId,
      ]);
      const user = result.rows[0];
      if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
        return res.status(400).json({ message: "Current password is incorrect." });
      }

      const hash = await bcrypt.hash(newPassword, 12);
      await pool.query(
        "UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2",
        [hash, req.userId]
      );
      await logFromRequest(req, {
        action: "password_change",
        category: "profile",
        message: `${req.user.name} changed their password`,
        targetType: "user",
        targetId: req.userId,
      });
      res.json({ message: "Password updated successfully." });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/", authorize("admin"), async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT id, first_name, last_name, email, role, email_verified, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(result.rows.map(formatUser));
  } catch (err) {
    next(err);
  }
});

router.patch(
  "/:id/role",
  validateUuidParams("id"),
  authorize("admin"),
  [body("role").isIn(["admin", "inspector", "user"])],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return validationErrors(res, errors);
      }

      const { id } = req.params;
      const { role } = req.body;
      const result = await pool.query(
        "UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
        [role, id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "User not found." });
      }
      const updated = formatUser(result.rows[0]);
      await logFromRequest(req, {
        action: "role_change",
        category: "user",
        message: `Changed role for ${updated.name} to ${role}`,
        targetType: "user",
        targetId: updated.id,
        metadata: { role },
      });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/:id", validateUuidParams("id"), authorize("admin"), async (req, res, next) => {
  try {
    if (req.params.id === req.userId) {
      return res.status(400).json({ message: "Cannot delete your own account." });
    }
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING first_name, last_name, email",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found." });
    }
    const removed = result.rows[0];
    await logFromRequest(req, {
      action: "delete",
      category: "user",
      message: `Removed user ${removed.first_name} ${removed.last_name} (${removed.email})`,
      targetType: "user",
      targetId: req.params.id,
    });
    res.json({ message: "User deleted." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
