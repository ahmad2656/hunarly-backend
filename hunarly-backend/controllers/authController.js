const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const generateToken = require("../utils/generateToken");
const { ROLES } = require("../utils/constants");

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw ApiError(409, "Email already registered");

  const allowedRoles = [ROLES.SEEKER, ROLES.EMPLOYER];
  const finalRole = allowedRoles.includes(role) ? role : ROLES.SEEKER;

  const user = await User.create({
    name,
    email,
    password,
    role: finalRole,
  });

  const token = generateToken(user._id, user.role);
  user.password = undefined;

  res
    .status(201)
    .json(ApiResponse(201, { user, token }, "Registered successfully"));
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw ApiError(401, "Invalid email or password");
  }

  if (role && user.role !== role) {
    throw ApiError(
      403,
      `This is a ${user.role} account. Please use the ${user.role} portal`,
    );
  }

  const token = generateToken(user._id, user.role);
  user.password = undefined;

  res
    .status(200)
    .json(ApiResponse(200, { user, token }, "Logged in successfully"));
});

exports.getMe = asyncHandler(async (req, res) => {
  res
    .status(200)
    .json(ApiResponse(200, { user: req.user }, "User fetched successfully"));
});
