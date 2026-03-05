// File: src/routes/authRoutes.js | Version: v1.0 | Phase: 2
// Description: Defines the API endpoints for authentication.

const express = require('express');
const router = express.Router();
const { register } = require('../controllers/authController');

// Route: /api/auth/register
router.post('/register', register);

module.exports = router;