// File: src/controllers/rideController.js | Version: v1.2 | Phase: 2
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

    // Broadcast block
    const io = req.app.get('io');
    if (io) {
      console.log(`📣 Broadcasting new ride ${newRide.id} to all drivers!`);
      io.emit('new_ride_request', {
        id: newRide.id.toString(), // CRITICAL: Convert BigInt to string for WebSocket transmission
        pickup_lat: newRide.pickup_lat,
        pickup_lng: newRide.pickup_lng,
        drop_lat: newRide.drop_lat,
        drop_lng: newRide.drop_lng,
        fare_amount: newRide.fare_amount.toString() 
      });
    }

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

// @route   GET /api/rides/available
// @desc    Get all requested rides (For Drivers)
// @access  Private (Requires Driver Token)
exports.getAvailableRides = async (req, res) => {
  try {
    // 1. Verify role
    if (req.user.role !== 'DRIVER') {
      return res.status(403).json({ message: 'Access denied. Drivers only.' });
    }

    // 2. Fetch rides without a driver
    const rides = await prisma.ride.findMany({
      where: { 
        status: 'REQUESTED', 
        driver_id: null 
      },
      // Include basic rider info so the driver knows who they are picking up
      include: { 
        rider: { select: { first_name: true, last_name: true, phone: true } } 
      }
    });

    // 3. Convert BigInts to strings for JSON response
    const formattedRides = rides.map(ride => ({
      ...ride,
      id: ride.id.toString(),
      rider_id: ride.rider_id.toString(),
      driver_id: ride.driver_id ? ride.driver_id.toString() : null
    }));

    res.status(200).json(formattedRides);

  } catch (error) {
    console.error('Get Available Rides Error:', error);
    res.status(500).json({ message: 'Server error fetching rides.' });
  }
};

// @route   PUT /api/rides/:id/accept
// @desc    Driver accepts a specific ride
// @access  Private (Requires Driver Token)
exports.acceptRide = async (req, res) => {
  try {
    if (req.user.role !== 'DRIVER') {
      return res.status(403).json({ message: 'Access denied. Drivers only.' });
    }

    const rideId = BigInt(req.params.id);
    const userId = BigInt(req.user.userId);

    // 1. Fetch the Driver profile associated with this User
    let driverProfile = await prisma.driver.findUnique({
      where: { user_id: userId }
    });

    // 2. If the driver profile doesn't exist yet, auto-create a mock one for testing
    if (!driverProfile) {
      driverProfile = await prisma.driver.create({
        data: {
          user_id: userId,
          license_number: 'TEST-LICENSE-123',
          approval_status: 'APPROVED'
        }
      });
    }

    // 3. Check if ride exists and is still available
    const ride = await prisma.ride.findUnique({ where: { id: rideId } });
    
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found.' });
    }
    if (ride.status !== 'REQUESTED') {
      return res.status(400).json({ message: 'Ride is no longer available.' });
    }

    // 4. Update the ride using the Driver ID (NOT the User ID)
    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data: {
        driver_id: driverProfile.id, // <-- This was the fix!
        status: 'ACCEPTED'
      }
    });

    res.status(200).json({
      message: 'Ride accepted successfully',
      ride: {
        ...updatedRide,
        id: updatedRide.id.toString(),
        rider_id: updatedRide.rider_id.toString(),
        driver_id: updatedRide.driver_id.toString()
      }
    });

  } catch (error) {
    console.error('Accept Ride Error:', error);
    res.status(500).json({ message: 'Server error accepting ride.' });
  }
};
