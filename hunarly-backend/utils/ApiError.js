const ApiError = (statusCode, message = 'Something went wrong') => {
 const error = new Error(message);
 error.statusCode = statusCode;
 error.success = false;
 return error;
};
module.exports = ApiError;