const SeekerProfile = require("../models/SeekerProfile");
const asyncHandler = require("../middleware/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

const EDITABLE_FIELDS = [
  "headline",
  "bio",
  "skills",
  "experienceYears",
  "education",
  "location",
  "preferredJobTypes",
  "preferredLocations",
  "expectedSalary",
];

exports.getMyProfile = asyncHandler(async (req, res) => {
  const profile = await SeekerProfile.findOne({ user: req.user._id });

  res
    .status(200)
    .json(ApiResponse(200, { profile }, "Profile fetched successfully"));
});

exports.upsertMyProfile = asyncHandler(async (req, res) => {
  const updates = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  let profile = await SeekerProfile.findOne({ user: req.user._id });
  if (!profile) profile = new SeekerProfile({ user: req.user._id });

  profile.set(updates);
  await profile.save();

  res
    .status(200)
    .json(ApiResponse(200, { profile }, "Profile saved successfully"));
});
