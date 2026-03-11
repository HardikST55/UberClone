// File: src/routes/adminRoutes.js | Version: v1.0 | Phase: 5
// Description: Protected routes for Admin Panel data fetching.

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const verifyToken = require('../middleware/authMiddleware');

// All admin routes must pass through the JWT verifier first!
router.get('/stats', verifyToken, adminController.getDashboardStats);
router.get('/users', verifyToken, adminController.getAllUsers);
router.get('/drivers', verifyToken, adminController.getAllDrivers);
router.get('/rides', verifyToken, adminController.getAllRides);

module.exports = router;