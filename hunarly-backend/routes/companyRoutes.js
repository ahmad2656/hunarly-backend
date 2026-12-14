const express = require("express");
const {
  getMyCompany,
  upsertMyCompany,
} = require("../controllers/companyController");
const { uploadLogo } = require("../controllers/uploadController");
const { companyValidator } = require("../validators/companyValidator");
const validateRequest = require("../middleware/validateRequest");
const { logoUpload } = require("../middleware/upload");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect, authorize(ROLES.EMPLOYER));

router
  .route("/me")
  .get(getMyCompany)
  .put(companyValidator, validateRequest, upsertMyCompany);

router.put("/me/logo", logoUpload, uploadLogo);

module.exports = router;
