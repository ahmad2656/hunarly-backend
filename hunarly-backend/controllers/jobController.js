const Job = require("../models/Job");
const Company = require("../models/Company");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

const EDITABLE_FIELDS = [
  "title",
  "description",
  "skills",
  "minExperience",
  "education",
  "location",
  "isRemote",
  "jobType",
  "salaryMin",
  "salaryMax",
  "deadline",
  "status",
];

const pickFields = (body) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  return data;
};

exports.createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });
  if (!company) {
    throw ApiError(
      400,
      "Please create your company profile before posting a job",
    );
  }

  const job = await Job.create({
    ...pickFields(req.body),
    employer: req.user._id,
    company: company._id,
  });

  res.status(201).json(ApiResponse(201, { job }, "Job posted successfully"));
});

exports.getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ employer: req.user._id }).sort({
    createdAt: -1,
  });

  res.status(200).json(ApiResponse(200, { jobs }, "Jobs fetched successfully"));
});

exports.updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, employer: req.user._id });
  if (!job) throw ApiError(404, "Job not found");

  job.set(pickFields(req.body));
  await job.save();

  res.status(200).json(ApiResponse(200, { job }, "Job updated successfully"));
});

exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndDelete({
    _id: req.params.id,
    employer: req.user._id,
  });
  if (!job) throw ApiError(404, "Job not found");

  res.status(200).json(ApiResponse(200, null, "Job deleted successfully"));
});
