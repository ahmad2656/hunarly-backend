const jwt = require('jsonwebtoken');
const { JWT_EXPIRY } = require('./constants');
const generateToken = (userId, role) => {
 return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
 expiresIn: JWT_EXPIRY
 });
};
module.exports = generateToken;