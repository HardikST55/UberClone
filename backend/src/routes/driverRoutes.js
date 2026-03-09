// File: src/routes/driverRoutes.js | Version: v1.0 | Phase: 4

const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');
const verifyToken = require('../middleware/authMiddleware');

// Secure route: Only logged-in drivers can change their status
router.put('/status', verifyToken, driverController.updateStatus);

module.exports = router;