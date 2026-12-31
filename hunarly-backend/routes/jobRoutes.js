const express = require("express");
const {
  createJob,
  getMyJobs,
  updateJob,
  deleteJob,
  getJobs,
  getJobById,
  getJobMatch,
  getRecommendedJobs,
  getSimilarJobs,
  getJobStats,
} = require("../controllers/jobController");
const {
  createJobValidator,
  updateJobValidator,
} = require("../validators/jobValidator");
const validateRequest = require("../middleware/validateRequest");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../utils/constants");
const {
  getRecommendedCandidates,
} = require("../controllers/candidateController");

const router = express.Router();

const employerOnly = [protect, authorize(ROLES.EMPLOYER)];
const seekerOnly = [protect, authorize(ROLES.SEEKER)];

router.get("/", getJobs);
router.get("/stats", getJobStats);
router.post("/", employerOnly, createJobValidator, validateRequest, createJob);

router.get("/mine", employerOnly, getMyJobs);
router.get("/recommended", seekerOnly, getRecommendedJobs);

router.get("/:id/match", seekerOnly, getJobMatch);
router.get("/:id/similar", getSimilarJobs);

router.get("/:id", getJobById);
router.put(
  "/:id",
  employerOnly,
  updateJobValidator,
  validateRequest,
  updateJob,
);
router.get(
  "/:id/recommended-candidates",
  employerOnly,
  getRecommendedCandidates,
);
router.delete("/:id", employerOnly, deleteJob);

module.exports = router;
