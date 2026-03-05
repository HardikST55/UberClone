// File: src/middleware/authMiddleware.js | Version: v1.0 | Phase: 2
// Description: Middleware to verify JWT tokens and protect routes.

const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  // Get token from header
  const authHeader = req.header('Authorization');

  // Check if no token
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token, authorization denied.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user payload (userId, role) to the request
    next(); // Move on to the next function (the controller)
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid.' });
  }
};