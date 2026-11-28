const { body } = require("express-validator");
const { COMPANY_SIZES } = require("../utils/constants");

exports.companyValidator = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Company name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("Company name cannot exceed 100 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Description cannot exceed 2000 characters"),
  body("website")
    .optional({ values: "falsy" })
    .trim()
    .isURL({ require_protocol: true })
    .withMessage(
      "Website must be a valid URL starting with http:// or https://",
    ),
  body("industry")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Industry is too long"),
  body("size")
    .optional()
    .isIn(COMPANY_SIZES)
    .withMessage(`Size must be one of: ${COMPANY_SIZES.join(", ")}`),
  body("location")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Location is too long"),
];
