const { body } = require("express-validator");
const { ROLES } = require("../utils/constants");

const allowedRoles = [ROLES.SEEKER, ROLES.EMPLOYER];

exports.registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 50 })
    .withMessage("Name cannot exceed 50 characters"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email")
    .toLowerCase(),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  body("role")
    .optional()
    .isIn(allowedRoles)
    .withMessage("Role must be seeker or employer"),
];

exports.loginValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email")
    .toLowerCase(),
  body("password").notEmpty().withMessage("Password is required"),
  body("role")
    .optional()
    .isIn(allowedRoles)
    .withMessage("Role must be seeker or employer"),
];
