const express = require("express");
const {
  getMyProfile,
  upsertMyProfile,
} = require("../controllers/seekerController");
const {
  uploadResume,
  uploadAvatar,
} = require("../controllers/uploadController");
const { profileValidator } = require("../validators/seekerValidator");
const validateRequest = require("../middleware/validateRequest");
const { resumeUpload, avatarUpload } = require("../middleware/upload");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect, authorize(ROLES.SEEKER));

router
  .route("/profile")
  .get(getMyProfile)
  .put(profileValidator, validateRequest, upsertMyProfile);

router.put("/resume", resumeUpload, uploadResume);
router.put("/avatar", avatarUpload, uploadAvatar);

module.exports = router;
