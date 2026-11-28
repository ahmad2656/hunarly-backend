const express = require("express");
const {
  getMyProfile,
  upsertMyProfile,
} = require("../controllers/seekerController");
const { profileValidator } = require("../validators/seekerValidator");
const validateRequest = require("../middleware/validateRequest");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect, authorize(ROLES.SEEKER));

router
  .route("/profile")
  .get(getMyProfile)
  .put(profileValidator, validateRequest, upsertMyProfile);

module.exports = router;
