// File: src/routes/rideRoutes.js | Version: v1.1 | Phase: 2
// Description: Defines the API endpoints for ride management.

const express = require('express');
const router = express.Router();
const { requestRide, getAvailableRides, acceptRide } = require('../controllers/rideController');

// The authMiddleware ensures only users with valid tokens can hit this endpoint
const authMiddleware = require('../middleware/authMiddleware');

// Route: /api/rides/request
router.post('/request', authMiddleware, requestRide);

// Route: /api/rides/available (Driver)
router.get('/available', authMiddleware, getAvailableRides);

// Route: /api/rides/:id/accept (Driver)
router.put('/:id/accept', authMiddleware, acceptRide);

module.exports = router;