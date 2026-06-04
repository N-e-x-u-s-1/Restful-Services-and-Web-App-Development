/**
 * JWT authentication and role-based authorization (admin, inspector, user).
 * Token payload: sub (user id), role, email — set in signToken().
 */
const jwt = require("jsonwebtoken");
const pool = require("../db/pool");
const { formatUser } = require("../utils/user");

/** Requires Authorization: Bearer <JWT>; sets req.userId and req.userRole */
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required." });
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.sub;
    req.userRole = payload.role;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

/** Restricts route to one or more roles after authenticate() */
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return res.status(403).json({ message: "Insufficient permissions." });
    }
    next();
  };
}

async function attachUser(req, res, next) {
  try {
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [req.userId]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: "User not found." });
    }
    req.user = formatUser(result.rows[0]);
    next();
  } catch (err) {
    next(err);
  }
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

module.exports = { authenticate, authorize, attachUser, signToken };
