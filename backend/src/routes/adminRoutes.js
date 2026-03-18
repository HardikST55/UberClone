// File: src/routes/adminRoutes.js | Version: v1.2 | Phase: 6
// Description: Protected routes for Admin Panel data fetching and mutation.

const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const verifyToken = require("../middleware/authMiddleware");

// GET Routes (Read-Only)
router.get("/stats", verifyToken, adminController.getDashboardStats);
router.get("/users", verifyToken, adminController.getAllUsers);
router.get("/drivers", verifyToken, adminController.getAllDrivers);
router.get("/rides", verifyToken, adminController.getAllRides);

// MUTATION Routes (Create, Edit & Delete)
router.post('/users', verifyToken, adminController.createUser);
router.put("/users/:id", verifyToken, adminController.updateUser);
router.delete("/users/:id", verifyToken, adminController.deleteUser);
router.delete("/rides/:id", verifyToken, adminController.deleteRide);

module.exports = router;
