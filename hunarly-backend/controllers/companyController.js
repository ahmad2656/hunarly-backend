const Company = require("../models/Company");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const Job = require("../models/Job");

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

exports.getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).select("-owner");
  if (!company) throw ApiError(404, "Company not found");

  const jobs = await Job.find({
    company: company._id,
    status: "open",
    $or: [{ deadline: null }, { deadline: { $gte: new Date() } }],
  })
    .select(
      "title location isRemote jobType salaryMin salaryMax skills createdAt",
    )
    .sort({ createdAt: -1 });

  res
    .status(200)
    .json(ApiResponse(200, { company, jobs }, "Company fetched successfully"));
});
