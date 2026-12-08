const { body } = require("express-validator");

exports.submitValidator = [
  body("answers")
    .isArray({ min: 5, max: 5 })
    .withMessage("Answers must be a list of exactly 5 items"),
  body("answers.*")
    .isInt({ min: -1, max: 3 })
    .withMessage("Each answer must be 0 to 3, or -1 if skipped")
    .toInt(),
];
