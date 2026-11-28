const ApiError = require("../utils/ApiError");

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw ApiError(401, "Not authenticated");
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw ApiError(
        403,
        `Access denied: ${req.user.role} role is not allowed`,
      );
    }
    next();
  };
};

module.exports = authorize;
