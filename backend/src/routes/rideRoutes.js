// File: src/routes/rideRoutes.js | Version: v1.5 | Phase: 6
// Description: Defines the API endpoints for ride management, including histories.

const express = require("express");
const router = express.Router();
const {
  requestRide,
  getAvailableRides,
  acceptRide,
  getRideById,
  cancelRide,
  completeRide,
  startRide,
  getRiderHistory,
  getDriverHistory,
} = require("../controllers/rideController");

const authMiddleware = require("../middleware/authMiddleware");

// Route: /api/rides/request
router.post("/request", authMiddleware, requestRide);

// Route: /api/rides/available (Driver)
router.get("/available", authMiddleware, getAvailableRides);

// Route: /api/rides/history (User)
router.get("/history", authMiddleware, getRiderHistory);

// Route: /api/rides/driver/history (Driver) <-- NEW ROUTE
router.get("/driver/history", authMiddleware, getDriverHistory);

// Route: /api/rides/:id/accept (Driver)
router.put("/:id/accept", authMiddleware, acceptRide);

// Route: /api/rides/:id (Sync Ride State)
router.get("/:id", authMiddleware, getRideById);

// Route: /api/rides/:id/cancel (Driver)
router.put("/:id/cancel", authMiddleware, cancelRide);

// Route: /api/rides/:id/complete (Driver)
router.put("/:id/complete", authMiddleware, completeRide);

// Route: /api/rides/:id/start (Driver)
router.put("/:id/start", authMiddleware, startRide);

module.exports = router;
