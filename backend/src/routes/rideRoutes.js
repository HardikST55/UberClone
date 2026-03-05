// File: src/routes/rideRoutes.js | Version: v1.0 | Phase: 2
// Description: Defines the API endpoints for ride management.

const express = require('express');
const router = express.Router();
const { requestRide } = require('../controllers/rideController');
const authMiddleware = require('../middleware/authMiddleware');

// Route: /api/rides/request
// The authMiddleware ensures only users with valid tokens can hit this endpoint
router.post('/request', authMiddleware, requestRide);

module.exports = router;