const express = require("express");
const {
  getMyCompany,
  upsertMyCompany,
} = require("../controllers/companyController");
const { companyValidator } = require("../validators/companyValidator");
const validateRequest = require("../middleware/validateRequest");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect, authorize(ROLES.EMPLOYER));

router
  .route("/me")
  .get(getMyCompany)
  .put(companyValidator, validateRequest, upsertMyCompany);

module.exports = router;
