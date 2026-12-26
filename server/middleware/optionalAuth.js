const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Optional Authentication Middleware
 * If a valid Bearer token is provided, populates req.user.
 * If no token or invalid token is provided, continues with req.user = null.
 * This allows public visitors to access public features while letting
 * authenticated users (technicians, EPCs, admins) receive personalized context.
 */
const optionalAuth = async (req, res, next) => {
  req.user = null;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    if (token && token.trim() !== '' && token !== 'null' && token !== 'undefined') {
      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET || 'renewtech_production_grade_jwt_secret_998822'
        );

        if (decoded && decoded.id) {
          const user = await User.findById(decoded.id).select('-password');
          if (user && user.status !== 'suspended') {
            req.user = user;
          }
        }
      } catch (err) {
        // Token invalid or expired: gracefully proceed as unauthenticated public user
        req.user = null;
      }
    }
  }

  next();
};

module.exports = optionalAuth;
