// ═══════════════════════════════════════════════════════════
// DESIGN PATTERN: Middleware Chain Pattern
// Each middleware has a single responsibility.
// Request pipeline: verifyToken → staffOnly → controller
// Architectural attribute addressed: PERFORMANCE
// Invalid/unauthorised requests are rejected early before
// reaching expensive database queries in the controller.
// ═══════════════════════════════════════════════════════════

const jwt    = require('jsonwebtoken');
const User   = require('../models/User');
const logger = require('../utils/logger');

// Verify JWT from Authorization header
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'User no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    logger.error(`Auth middleware error: ${err.message}`);
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token has expired. Please login again.' });
    }
    return res.status(403).json({ message: 'Invalid token.' });
  }
};

// Staff only guard
const staffOnly = (req, res, next) => {
  if (req.user.role !== 'staff') {
    logger.warn(`Unauthorised staff access attempt by user: ${req.user._id}`);
    return res.status(403).json({ message: 'Access denied. Staff only.' });
  }
  next();
};

module.exports = { verifyToken, staffOnly };
