const rateLimit = require("express-rate-limit");
const ApiError = require("../utils/ApiError");

const isProduction = process.env.NODE_ENV === "production";
const FIFTEEN_MINUTES = 15 * 60 * 1000;

const limitHandler = (req, res, next, options) => {
  next(ApiError(options.statusCode, options.message));
};

// Each page makes several API calls, so the general limit allows normal browsing.
// Development gets a much higher ceiling so testing never trips it.
const generalLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: isProduction ? 500 : 5000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: "Too many requests, please try again later",
  handler: limitHandler,
});

const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: isProduction ? 10 : 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: "Too many login attempts, please try again after 15 minutes",
  handler: limitHandler,
});

module.exports = { generalLimiter, authLimiter };
