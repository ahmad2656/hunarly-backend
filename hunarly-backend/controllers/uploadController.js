const SeekerProfile = require("../models/SeekerProfile");
const Company = require("../models/Company");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const { uploadBuffer, deleteFile } = require("../services/uploadService");

exports.uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError(400, "Please attach a resume file");

  const profile = await SeekerProfile.findOne({ user: req.user._id });
  if (!profile) {
    throw ApiError(
      400,
      "Please complete your profile before uploading a resume",
    );
  }

  const result = await uploadBuffer(req.file.buffer, {
    folder: "hunarly/resumes",
    resource_type: "raw",
    public_id: `resume_${req.user._id}_${Date.now()}.pdf`,
  });

  const oldPublicId = profile.resume?.publicId;
  profile.resume = { url: result.secure_url, publicId: result.public_id };
  await profile.save();

  await deleteFile(oldPublicId, "raw");

  res
    .status(200)
    .json(
      ApiResponse(
        200,
        { resume: profile.resume },
        "Resume uploaded successfully",
      ),
    );
});

exports.uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError(400, "Please attach a photo");

  const profile = await SeekerProfile.findOne({ user: req.user._id });
  if (!profile) {
    throw ApiError(
      400,
      "Please complete your profile before uploading a photo",
    );
  }

  const result = await uploadBuffer(req.file.buffer, {
    folder: "hunarly/avatars",
    resource_type: "image",
    transformation: [
      { width: 400, height: 400, crop: "fill", gravity: "face" },
    ],
  });

  const oldPublicId = profile.avatar?.publicId;
  profile.avatar = { url: result.secure_url, publicId: result.public_id };
  await profile.save();

  await deleteFile(oldPublicId, "image");

  res
    .status(200)
    .json(
      ApiResponse(
        200,
        { avatar: profile.avatar },
        "Photo uploaded successfully",
      ),
    );
});

exports.uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError(400, "Please attach a logo image");

  const company = await Company.findOne({ owner: req.user._id });
  if (!company) {
    throw ApiError(
      400,
      "Please create your company profile before uploading a logo",
    );
  }

  const result = await uploadBuffer(req.file.buffer, {
    folder: "hunarly/logos",
    resource_type: "image",
    transformation: [{ width: 400, height: 400, crop: "limit" }],
  });

  const oldPublicId = company.logo?.publicId;
  company.logo = { url: result.secure_url, publicId: result.public_id };
  await company.save();

  await deleteFile(oldPublicId, "image");

  res
    .status(200)
    .json(
      ApiResponse(200, { logo: company.logo }, "Logo uploaded successfully"),
    );
});
