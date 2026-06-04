const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { body, validationResult } = require("express-validator");
const pool = require("../db/pool");
const { formatUser } = require("../utils/user");
const { signToken } = require("../middleware/auth");
const { sendOtpEmail, sendPasswordResetEmail } = require("../services/email");
const { recordActivity } = require("../services/activityLog");

const router = express.Router();

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const registerValidators = [
  body("firstName").trim().notEmpty().withMessage("First name is required."),
  body("lastName").trim().notEmpty().withMessage("Last name is required."),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters."),
];

async function handleRegister(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const { firstName, lastName, email, password } = req.body;
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: "Email already registered." });
    }

    const hash = await bcrypt.hash(password, 12);
    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, otp_code, otp_expires_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [firstName, lastName, email, hash, otp, otpExpires]
    );

    await sendOtpEmail(email, otp);
    await recordActivity({
      userName: `${firstName} ${lastName}`,
      userRole: "user",
      action: "register",
      category: "auth",
      message: `New account registered: ${email}`,
      metadata: { email },
    });
    res.status(201).json({ message: "Registration successful. Please verify your email.", email });
  } catch (err) {
    next(err);
  }
}

router.post("/register", registerValidators, handleRegister);

router.post(
  "/signup",
  [
    body("name").optional(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 }),
  ],
  async (req, res, next) => {
    const name = (req.body.name || "").trim();
    const parts = name.split(/\s+/);
    req.body = {
      ...req.body,
      firstName: parts[0] || "User",
      lastName: parts.slice(1).join(" ") || "Account",
    };
    return handleRegister(req, res, next);
  }
);

router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: "Invalid credentials." });
      }

      const { email, password } = req.body;
      const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      const user = result.rows[0];
      if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ message: "Invalid email or password." });
      }
      if (!user.email_verified) {
        return res.status(403).json({ message: "Please verify your email before logging in." });
      }

      const formatted = formatUser(user);
      await recordActivity({
        userId: formatted.id,
        userName: formatted.name,
        userRole: formatted.role,
        action: "login",
        category: "auth",
        message: `${formatted.name} signed in`,
        metadata: { email: formatted.email },
      });
      res.json({ token: signToken(formatted), user: formatted });
    } catch (err) {
      next(err);
    }
  }
);

router.post("/logout", async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (header?.startsWith("Bearer ")) {
      const jwt = require("jsonwebtoken");
      try {
        const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
        const u = await pool.query("SELECT first_name, last_name, role FROM users WHERE id = $1", [
          payload.sub,
        ]);
        if (u.rows[0]) {
          const name = `${u.rows[0].first_name} ${u.rows[0].last_name}`.trim();
          await recordActivity({
            userId: payload.sub,
            userName: name,
            userRole: u.rows[0].role,
            action: "logout",
            category: "auth",
            message: `${name} signed out`,
          });
        }
      } catch {
        /* ignore invalid token on logout */
      }
    }
    res.json({ message: "Logged out successfully." });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/verify-email",
  [body("email").isEmail().normalizeEmail(), body("otp").isLength({ min: 6, max: 6 })],
  async (req, res, next) => {
    try {
      const { email, otp } = req.body;
      const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      const user = result.rows[0];
      if (!user) {
        return res.status(400).json({ message: "Invalid or expired code." });
      }
      if (user.otp_code !== otp || !user.otp_expires_at || new Date(user.otp_expires_at) < new Date()) {
        return res.status(400).json({ message: "Invalid or expired code." });
      }

      await pool.query(
        `UPDATE users SET email_verified = TRUE, otp_code = NULL, otp_expires_at = NULL, updated_at = NOW()
         WHERE id = $1 RETURNING *`,
        [user.id]
      );
      const updated = await pool.query("SELECT * FROM users WHERE id = $1", [user.id]);
      const formatted = formatUser(updated.rows[0]);
      await recordActivity({
        userId: formatted.id,
        userName: formatted.name,
        userRole: formatted.role,
        action: "verify_email",
        category: "auth",
        message: `${formatted.name} verified their email`,
        metadata: { email: formatted.email },
      });
      res.json({ token: signToken(formatted), user: formatted });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/resend-otp",
  [body("email").isEmail().normalizeEmail()],
  async (req, res, next) => {
    try {
      const { email } = req.body;
      const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      const user = result.rows[0];
      if (!user) {
        return res.json({ message: "If the email exists, a code was sent." });
      }
      const otp = generateOtp();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
      await pool.query(
        "UPDATE users SET otp_code = $1, otp_expires_at = $2 WHERE id = $3",
        [otp, otpExpires, user.id]
      );
      await sendOtpEmail(email, otp);
      res.json({ message: "Verification code sent." });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/forgot-password",
  [body("email").isEmail().normalizeEmail()],
  async (req, res, next) => {
    try {
      const { email } = req.body;
      const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      const user = result.rows[0];
      if (user) {
        const token = crypto.randomBytes(32).toString("hex");
        const expires = new Date(Date.now() + 60 * 60 * 1000);
        await pool.query(
          "UPDATE users SET reset_token = $1, reset_token_expires_at = $2 WHERE id = $3",
          [token, expires, user.id]
        );
        await sendPasswordResetEmail(email, token);
      }
      res.json({ message: "If the email exists, a reset link was sent." });
    } catch (err) {
      if (err.message?.includes("SMTP") || err.code === "EAUTH") {
        console.error("Password reset email failed:", err.message);
        return res.status(503).json({ message: "Email service unavailable. Check SMTP settings." });
      }
      next(err);
    }
  }
);

router.post(
  "/reset-password",
  [body("token").notEmpty(), body("password").isLength({ min: 8 })],
  async (req, res, next) => {
    try {
      const { token, password } = req.body;
      const result = await pool.query(
        `SELECT * FROM users WHERE reset_token = $1 AND reset_token_expires_at > NOW()`,
        [token]
      );
      const user = result.rows[0];
      if (!user) {
        return res.status(400).json({ message: "Invalid or expired reset token." });
      }
      const hash = await bcrypt.hash(password, 12);
      await pool.query(
        `UPDATE users SET password_hash = $1, reset_token = NULL, reset_token_expires_at = NULL, updated_at = NOW()
         WHERE id = $2`,
        [hash, user.id]
      );
      await recordActivity({
        userId: user.id,
        userName: `${user.first_name} ${user.last_name}`.trim(),
        userRole: user.role,
        action: "password_reset",
        category: "auth",
        message: `Password reset completed for ${user.email}`,
        metadata: { email: user.email },
      });
      res.json({ message: "Password reset successful." });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
