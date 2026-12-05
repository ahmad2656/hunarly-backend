const { body } = require("express-validator");
const { EMPLOYER_STATUSES } = require("../utils/constants");

exports.applyValidator = [
  body("coverNote")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Cover note cannot exceed 1000 characters"),
];

exports.statusValidator = [
  body("status")
    .isIn(EMPLOYER_STATUSES)
    .withMessage(`Status must be one of: ${EMPLOYER_STATUSES.join(", ")}`),
];
