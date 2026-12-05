const express = require("express");
const {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
} = require("../controllers/applicationController");
const {
  applyValidator,
  statusValidator,
} = require("../validators/applicationValidator");
const validateRequest = require("../middleware/validateRequest");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../utils/constants");

const router = express.Router();

const employerOnly = [protect, authorize(ROLES.EMPLOYER)];
const seekerOnly = [protect, authorize(ROLES.SEEKER)];

router.post(
  "/jobs/:jobId",
  seekerOnly,
  applyValidator,
  validateRequest,
  applyToJob,
);
router.get("/mine", seekerOnly, getMyApplications);

router.get("/jobs/:jobId", employerOnly, getJobApplications);
router.patch(
  "/:id/status",
  employerOnly,
  statusValidator,
  validateRequest,
  updateApplicationStatus,
);

module.exports = router;
