// =========================================================
// 📁 utils/auth.js — JWT Utilities & Authentication Middleware
// =========================================================

const jwt = require('jsonwebtoken');

const JWT_SECRET = 'my-super-secret-key-12345';

/**
 * Generates a JWT token for testing.
 * @param {object} payload
 * @returns {string} token
 */
function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
}

/**
 * Express middleware to protect routes.
 * Checks for token inside the Authorization Header.
 */
function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  // 1. Missing Token Scenario (401 Unauthorized)
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'fail',
      message: 'Access denied. No token provided.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify the JWT token
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    // 2. Invalid Token Scenario (403 Forbidden)
    return res.status(403).json({
      status: 'fail',
      message: 'Invalid or expired token.',
    });
  }
}

module.exports = {
  generateToken,
  protect,
};
