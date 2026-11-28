const { body } = require("express-validator");
const { JOB_TYPES, EDUCATION_LEVELS } = require("../utils/constants");

exports.profileValidator = [
  body("headline")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Headline cannot exceed 100 characters"),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Bio cannot exceed 1000 characters"),
  body("skills")
    .optional()
    .isArray({ max: 50 })
    .withMessage("Skills must be a list of up to 50 items"),
  body("skills.*").isString().withMessage("Each skill must be text"),
  body("experienceYears")
    .optional()
    .isFloat({ min: 0, max: 60 })
    .withMessage("Experience must be between 0 and 60 years"),
  body("education")
    .optional()
    .isIn(EDUCATION_LEVELS)
    .withMessage("Invalid education level"),
  body("location")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Location is too long"),
  body("preferredJobTypes")
    .optional()
    .isArray()
    .withMessage("Preferred job types must be a list"),
  body("preferredJobTypes.*")
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(", ")}`),
  body("preferredLocations")
    .optional()
    .isArray()
    .withMessage("Preferred locations must be a list"),
  body("expectedSalary")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Expected salary cannot be negative"),
];
