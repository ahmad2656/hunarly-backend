const { body } = require("express-validator");
const {
  JOB_TYPES,
  EDUCATION_LEVELS,
  JOB_STATUS,
} = require("../utils/constants");

const rules = (isCreate) => {
  const f = (name) => (isCreate ? body(name) : body(name).optional());

  return [
    f("title")
      .trim()
      .notEmpty()
      .withMessage("Title is required")
      .isLength({ max: 100 })
      .withMessage("Title cannot exceed 100 characters"),
    f("description")
      .trim()
      .notEmpty()
      .withMessage("Description is required")
      .isLength({ max: 5000 })
      .withMessage("Description cannot exceed 5000 characters"),
    f("skills")
      .isArray({ min: 1, max: 30 })
      .withMessage("Skills must be a list of 1 to 30 items"),
    body("skills.*").isString().withMessage("Each skill must be text"),
    f("jobType")
      .isIn(JOB_TYPES)
      .withMessage(`Job type must be one of: ${JOB_TYPES.join(", ")}`),
    f("salaryMin")
      .isFloat({ min: 0 })
      .withMessage("Minimum salary is required"),
    f("salaryMax")
      .isFloat({ min: 0 })
      .withMessage("Maximum salary is required")
      .custom((value, { req }) => {
        if (
          req.body.salaryMin !== undefined &&
          Number(value) < Number(req.body.salaryMin)
        ) {
          throw new Error("Maximum salary cannot be less than minimum salary");
        }
        return true;
      }),
    body("minExperience")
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
    body("isRemote")
      .optional()
      .isBoolean()
      .withMessage("isRemote must be true or false"),
    body("deadline")
      .optional()
      .isISO8601()
      .isAfter()
      .withMessage("Deadline must be a valid future date"),
    body("status")
      .optional()
      .isIn(JOB_STATUS)
      .withMessage("Status must be open or closed"),
    body("challenge")
      .optional()
      .isArray({ min: 5, max: 5 })
      .withMessage("Challenge must have exactly 5 questions"),
    body("challenge.*.question")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Each question needs text"),
    body("challenge.*.options")
      .optional()
      .isArray({ min: 4, max: 4 })
      .withMessage("Each question needs exactly 4 options"),
    body("challenge.*.correctIndex")
      .optional()
      .isInt({ min: 0, max: 3 })
      .withMessage("correctIndex must be between 0 and 3"),
  ];
};

exports.createJobValidator = rules(true);
exports.updateJobValidator = rules(false);
