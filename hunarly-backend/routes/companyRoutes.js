const express = require("express");
const {
  getMyCompany,
  upsertMyCompany,
  getCompanyById,
} = require("../controllers/companyController");
const { uploadLogo } = require("../controllers/uploadController");
const { companyValidator } = require("../validators/companyValidator");
const validateRequest = require("../middleware/validateRequest");
const { logoUpload } = require("../middleware/upload");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../utils/constants");

const router = express.Router();

const employerOnly = [protect, authorize(ROLES.EMPLOYER)];

router
  .route("/me")
  .get(employerOnly, getMyCompany)
  .put(employerOnly, companyValidator, validateRequest, upsertMyCompany);

router.put("/me/logo", employerOnly, logoUpload, uploadLogo);

router.get("/:id", getCompanyById);

module.exports = router;
