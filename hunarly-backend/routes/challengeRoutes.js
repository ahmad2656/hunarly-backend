const express = require("express");
const {
  startChallenge,
  submitChallenge,
} = require("../controllers/challengeController");
const { submitValidator } = require("../validators/challengeValidator");
const validateRequest = require("../middleware/validateRequest");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect, authorize(ROLES.SEEKER));

router.post("/:jobId/start", startChallenge);
router.post(
  "/:jobId/submit",
  submitValidator,
  validateRequest,
  submitChallenge,
);

module.exports = router;
