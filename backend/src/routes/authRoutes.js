// File: src/routes/authRoutes.js | Version: v1.2 | Phase: 6
// Description: Defines the API endpoints for authentication.

const express = require('express');
const router = express.Router();

// 1. Import the middleware!
const verifyToken = require('../middleware/authMiddleware');

// 2. Add updateFcmToken to the destructured imports so we can use it cleanly
const { register, login, updateFcmToken } = require('../controllers/authController');

// Route: /api/auth/register
router.post('/register', register);

// Route: /api/auth/login
router.post('/login', login);

// Route: /api/auth/fcm-token
// 3. Now we use the destructured function directly, matching the style above
router.put('/fcm-token', verifyToken, updateFcmToken);

module.exports = router;