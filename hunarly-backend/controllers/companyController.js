const Company = require("../models/Company");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const EDITABLE_FIELDS = [
  "name",
  "description",
  "website",
  "industry",
  "size",
  "location",
];

exports.getMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });

  res
    .status(200)
    .json(ApiResponse(200, { company }, "Company fetched successfully"));
});

exports.upsertMyCompany = asyncHandler(async (req, res) => {
  const updates = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  let company = await Company.findOne({ owner: req.user._id });

  if (!company) {
    if (!updates.name) throw ApiError(400, "Company name is required");
    company = new Company({ owner: req.user._id });
  }

  company.set(updates);
  await company.save();

  res
    .status(200)
    .json(ApiResponse(200, { company }, "Company saved successfully"));
});
