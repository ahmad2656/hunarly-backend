const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');
const validateRequest = (req, res, next) => {
 const errors = validationResult(req);
 if (!errors.isEmpty()) {
 const firstError = errors.array()[0].msg;
 return next(ApiError(400, firstError));
 }
 next();
};
module.exports = validateRequest;