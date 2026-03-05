// File: src/controllers/rideController.js | Version: v1.0 | Phase: 2
// Description: Handles ride creation, acceptance, and updates.

const prisma = require('../config/prisma');

// @route   POST /api/rides/request
// @desc    Rider requests a new ride
// @access  Private (Requires Token)
exports.requestRide = async (req, res) => {
  try {
    const { pickup_lat, pickup_lng, drop_lat, drop_lng } = req.body;
    const riderId = req.user.userId; // Extracted from the JWT middleware

    // Basic validation
    if (!pickup_lat || !pickup_lng || !drop_lat || !drop_lng) {
      return res.status(400).json({ message: 'Please provide all location coordinates.' });
    }

    // Mock fare calculation (In production, you'd use Google Maps Distance Matrix API)
    // For MVP, we'll just set a random flat rate between $10 and $30
    const calculatedFare = (Math.random() * (30 - 10) + 10).toFixed(2);

    // Create the ride in the database
    const newRide = await prisma.ride.create({
      data: {
        rider_id: BigInt(riderId),
        pickup_lat,
        pickup_lng,
        drop_lat,
        drop_lng,
        fare_amount: calculatedFare,
        status: 'REQUESTED'
      }
    });

    // Note: Prisma returns BigInts as standard JS BigInt objects which cannot be cleanly converted to JSON by default.
    // We convert it to a string for the response.
    res.status(201).json({
      message: 'Ride requested successfully',
      ride: {
        ...newRide,
        id: newRide.id.toString(),
        rider_id: newRide.rider_id.toString(),
        driver_id: newRide.driver_id ? newRide.driver_id.toString() : null
      }
    });

  } catch (error) {
    console.error('Ride Request Error:', error);
    res.status(500).json({ message: 'Server error while requesting ride.' });
  }
};