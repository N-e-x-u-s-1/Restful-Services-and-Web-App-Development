/** Consistent JSON error/success helpers for REST handlers */

function sendError(res, status, message) {
  return res.status(status).json({ message });
}

function validationErrors(res, errors) {
  const first = errors.array()[0];
  return res.status(400).json({ message: first?.msg || "Validation failed." });
}

module.exports = { sendError, validationErrors };
