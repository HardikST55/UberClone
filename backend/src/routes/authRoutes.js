// File: src/routes/authRoutes.js | Version: v1.1 | Phase: 2
// Description: Defines the API endpoints for authentication.

const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

// Route: /api/auth/register
router.post('/register', register);

// Route: /api/auth/login
router.post('/login', login);

router.put('/fcm-token', verifyToken, authController.updateFcmToken);

module.exports = router;