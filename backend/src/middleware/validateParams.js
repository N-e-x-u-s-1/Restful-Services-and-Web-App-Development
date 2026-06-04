const { param, validationResult } = require("express-validator");

/** Validates path params as UUIDs before DB queries (returns 400 instead of 500). */
function validateUuidParams(...names) {
  const checks = names.map((name) =>
    param(name).isUUID().withMessage(`Invalid ${name}: must be a valid UUID.`)
  );
  return [
    ...checks,
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }
      next();
    },
  ];
}

module.exports = { validateUuidParams };
