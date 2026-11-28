const rateLimit = require("express-rate-limit");
const ApiError = require("../utils/ApiError");

const limitHandler = (req, res, next, options) => {
  next(ApiError(options.statusCode, options.message));
};

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: "Too many requests, please try again later",
  handler: limitHandler,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: "Too many login attempts, please try again after 15 minutes",
  handler: limitHandler,
});

module.exports = { generalLimiter, authLimiter };
