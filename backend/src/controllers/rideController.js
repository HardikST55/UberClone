// File: src/controllers/rideController.js | Version: v1.7 | Phase: 6
// Description: Handles ride creation, acceptance, and updates.

const prisma = require("../config/prisma");
const { Expo } = require("expo-server-sdk");

// Initialize the Expo client
const expo = new Expo();

// @route   POST /api/rides/request
// @desc    Rider requests a new ride
// @access  Private (Requires Token)
exports.requestRide = async (req, res) => {
  try {
    const { pickup_lat, pickup_lng, drop_lat, drop_lng } = req.body;
    const riderId = req.user.userId; // Extracted from the JWT middleware

    // Basic validation
    if (!pickup_lat || !pickup_lng || !drop_lat || !drop_lng) {
      return res
        .status(400)
        .json({ message: "Please provide all location coordinates." });
    }

    // Mock fare calculation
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
        status: "REQUESTED",
      },
    });

    const rideIdString = newRide.id.toString(); // Safely convert BigInt

    // Broadcast block
    const io = req.app.get("io");
    if (io) {
      console.log(`📣 Broadcasting new ride ${rideIdString} to all drivers!`);
      io.emit("new_ride_request", {
        id: rideIdString,
        pickup_lat: newRide.pickup_lat,
        pickup_lng: newRide.pickup_lng,
        drop_lat: newRide.drop_lat,
        drop_lng: newRide.drop_lng,
        fare_amount: newRide.fare_amount.toString(),
      });
    }

    // ==========================================
    // 3. 🚨 FIRE EXPO PUSH NOTIFICATIONS 🚨
    // ==========================================

    // Find all online drivers and include their User profile (which holds the token)
    const onlineDrivers = await prisma.driver.findMany({
      where: { is_online: true },
      include: { user: true },
    });

    let messages = [];

    for (let driver of onlineDrivers) {
      const pushToken = driver.user.fcm_token;

      // Check if it's a valid Expo token
      if (pushToken && Expo.isExpoPushToken(pushToken)) {
        messages.push({
          to: pushToken,
          sound: "default",
          title: "🚨 New Ride Request!",
          body: `Tap to accept! Est. Fare: $${calculatedFare}`, // <-- FIXED: Uses calculatedFare
          data: { rideId: rideIdString }, // <-- FIXED: Uses safely converted string ID
        });
      }
    }

    // Send the notifications in chunks (Expo requirement for scalability)
    const chunks = expo.chunkPushNotifications(messages);
    for (let chunk of chunks) {
      try {
        await expo.sendPushNotificationsAsync(chunk);
        console.log("📲 Push Notifications sent successfully!");
      } catch (error) {
        console.error("❌ Error sending push notification:", error);
      }
    }

    // Return success to the Rider
    res.status(201).json({
      message: "Ride requested successfully",
      ride: {
        ...newRide,
        id: rideIdString,
        rider_id: newRide.rider_id.toString(),
        driver_id: newRide.driver_id ? newRide.driver_id.toString() : null,
      },
    });
  } catch (error) {
    console.error("Ride Request Error:", error);
    res.status(500).json({ message: "Server error while requesting ride." });
  }
};

// @route   GET /api/rides/available
// @desc    Get all requested rides (For Drivers)
// @access  Private (Requires Driver Token)
exports.getAvailableRides = async (req, res) => {
  try {
    // 1. Verify role
    if (req.user.role !== "DRIVER") {
      return res.status(403).json({ message: "Access denied. Drivers only." });
    }

    // 2. Fetch rides without a driver
    const rides = await prisma.ride.findMany({
      where: {
        status: "REQUESTED",
        driver_id: null,
      },
      // Include basic rider info so the driver knows who they are picking up
      include: {
        rider: { select: { first_name: true, last_name: true, phone: true } },
      },
    });

    // 3. Convert BigInts to strings for JSON response
    const formattedRides = rides.map((ride) => ({
      ...ride,
      id: ride.id.toString(),
      rider_id: ride.rider_id.toString(),
      driver_id: ride.driver_id ? ride.driver_id.toString() : null,
    }));

    res.status(200).json(formattedRides);
  } catch (error) {
    console.error("Get Available Rides Error:", error);
    res.status(500).json({ message: "Server error fetching rides." });
  }
};

// @route   PUT /api/rides/:id/accept
// @desc    Driver accepts a specific ride
// @access  Private (Requires Driver Token)
exports.acceptRide = async (req, res) => {
  try {
    if (req.user.role !== "DRIVER") {
      return res.status(403).json({ message: "Access denied. Drivers only." });
    }

    const rideId = BigInt(req.params.id);
    const userId = BigInt(req.user.userId || req.user.id);

    // 1. Fetch the Driver profile associated with this User
    let driverProfile = await prisma.driver.findUnique({
      where: { user_id: userId },
    });

    // 2. If the driver profile doesn't exist yet, auto-create a mock one for testing
    if (!driverProfile) {
      driverProfile = await prisma.driver.create({
        data: {
          user_id: userId,
          license_number: "TEST-LICENSE-123",
          approval_status: "APPROVED",
        },
      });
    }

    // 3. Check if ride exists and is still available
    const ride = await prisma.ride.findUnique({ where: { id: rideId } });

    if (!ride) {
      return res.status(404).json({ message: "Ride not found." });
    }
    if (ride.status !== "REQUESTED") {
      return res.status(400).json({ message: "Ride is no longer available." });
    }

    // 4. Update the ride and INCLUDE the rider's profile so we can get their Push Token!
    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data: {
        driver_id: driverProfile.id,
        status: "ACCEPTED",
      },
      include: {
        rider: true, // <--- Grabs the Rider's User record!
      },
    });

    // ==========================================
    // 5. 🚨 FIRE EXPO PUSH NOTIFICATION TO RIDER 🚨
    // ==========================================
    const riderToken = updatedRide.rider.fcm_token;

    if (riderToken && Expo.isExpoPushToken(riderToken)) {
      try {
        await expo.sendPushNotificationsAsync([
          {
            to: riderToken,
            sound: "default",
            title: "🚗 Driver on the way!",
            body: `Your driver has accepted the ride and is heading to your pickup location.`,
            data: { rideId: updatedRide.id.toString(), status: "ACCEPTED" },
          },
        ]);
        console.log("📲 Acceptance Push Notification sent to Rider!");
      } catch (error) {
        console.error("❌ Error sending acceptance push notification:", error);
      }
    }

    // 6. Return response to the Driver app
    res.status(200).json({
      message: "Ride accepted successfully",
      ride: {
        ...updatedRide,
        id: updatedRide.id.toString(),
        rider_id: updatedRide.rider_id.toString(),
        driver_id: updatedRide.driver_id.toString(),
        // remove the nested rider object from the response so we don't leak passwords to the driver
        rider: undefined,
      },
    });
  } catch (error) {
    console.error("Accept Ride Error:", error);
    res.status(500).json({ message: "Server error accepting ride." });
  }
};

// @route   GET /api/rides/:id
// @desc    Get details of a specific ride (For syncing state)
// @access  Private
exports.getRideById = async (req, res) => {
  try {
    const rideId = BigInt(req.params.id);
    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
    });

    if (!ride) {
      return res.status(404).json({ message: "Ride not found." });
    }

    res.status(200).json({
      ...ride,
      id: ride.id.toString(),
      rider_id: ride.rider_id.toString(),
      driver_id: ride.driver_id ? ride.driver_id.toString() : null,
    });
  } catch (error) {
    console.error("Get Ride By Id Error:", error);
    res.status(500).json({ message: "Server error fetching ride." });
  }
};

// @route   PUT /api/rides/:id/cancel
// @desc    Driver or Rider cancels the ride
// @access  Private
exports.cancelRide = async (req, res) => {
  try {
    const rideId = BigInt(req.params.id);
    const { reason } = req.body; // e.g., 'test' or 'develop'

    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data: { status: "CANCELLED" },
      include: { rider: true },
    });

    // 1. Broadcast cancellation via WebSockets
    const io = req.app.get("io");
    if (io) {
      io.emit("ride_cancelled", { rideId: updatedRide.id.toString(), reason });
    }

    // 2. Send Push Notification to Rider
    const riderToken = updatedRide.rider?.fcm_token;
    if (riderToken && Expo.isExpoPushToken(riderToken)) {
      await expo.sendPushNotificationsAsync([
        {
          to: riderToken,
          sound: "default",
          title: "🚫 Ride Cancelled",
          body: `The driver cancelled the ride. Reason: ${reason || "Not specified"}`,
          data: { rideId: updatedRide.id.toString(), status: "CANCELLED" },
        },
      ]);
    }

    res.status(200).json({ message: "Ride cancelled successfully" });
  } catch (error) {
    console.error("Cancel Ride Error:", error);
    res.status(500).json({ message: "Server error cancelling ride." });
  }
};

// @route   PUT /api/rides/:id/complete
// @desc    Driver completes the ride
// @access  Private (Driver only)
exports.completeRide = async (req, res) => {
  try {
    if (req.user.role !== "DRIVER") {
      return res.status(403).json({ message: "Access denied. Drivers only." });
    }

    const rideId = BigInt(req.params.id);

    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data: { status: "COMPLETED" },
      include: { rider: true },
    });

    // 1. Broadcast completion via WebSockets
    const io = req.app.get("io");
    if (io) {
      io.emit("ride_completed", { rideId: updatedRide.id.toString() });
    }

    // 2. Send Push Notification to Rider
    const riderToken = updatedRide.rider?.fcm_token;
    if (riderToken && Expo.isExpoPushToken(riderToken)) {
      await expo.sendPushNotificationsAsync([
        {
          to: riderToken,
          sound: "default",
          title: "🏁 Ride Completed!",
          body: `You have arrived at your destination.`,
          data: { rideId: updatedRide.id.toString(), status: "COMPLETED" },
        },
      ]);
    }

    res.status(200).json({ message: "Ride completed successfully" });
  } catch (error) {
    console.error("Complete Ride Error:", error);
    res.status(500).json({ message: "Server error completing ride." });
  }
};

// @route   PUT /api/rides/:id/start
// @desc    Driver marks rider as picked up (Ride officially starts)
// @access  Private (Driver only)
exports.startRide = async (req, res) => {
  try {
    if (req.user.role !== "DRIVER") {
      return res.status(403).json({ message: "Access denied. Drivers only." });
    }

    const rideId = BigInt(req.params.id);

    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data: { status: "STARTED" },
      include: { rider: true },
    });

    // 1. Broadcast "Picked Up" status via WebSockets
    const io = req.app.get("io");
    if (io) {
      io.emit("ride_started", { rideId: updatedRide.id.toString() });
    }

    // 2. Send Push Notification to Rider
    const riderToken = updatedRide.rider?.fcm_token;
    if (riderToken && Expo.isExpoPushToken(riderToken)) {
      await expo.sendPushNotificationsAsync([
        {
          to: riderToken,
          sound: "default",
          title: "🚕 You're in!",
          body: `Ride started. Heading to your destination now.`,
          data: { rideId: updatedRide.id.toString(), status: "STARTED" },
        },
      ]);
    }

    res.status(200).json({ message: "Ride started successfully" });
  } catch (error) {
    console.error("Start Ride Error:", error);
    res.status(500).json({ message: "Server error starting ride." });
  }
};

// @route   GET /api/rides/history
// @desc    Get ride history for the logged-in rider
// @access  Private
exports.getRiderHistory = async (req, res) => {
  try {
    const riderId = BigInt(req.user.userId || req.user.id);
    const rides = await prisma.ride.findMany({
      where: { rider_id: riderId },
      orderBy: { requested_at: "desc" },
      include: {
        driver: {
          include: { user: { select: { first_name: true, last_name: true } } },
        },
      },
    });

    const formattedRides = rides.map((ride) => ({
      ...ride,
      id: ride.id.toString(),
      rider_id: ride.rider_id.toString(),
      driver_id: ride.driver_id ? ride.driver_id.toString() : null,
    }));

    res.status(200).json(formattedRides);
  } catch (error) {
    console.error("Get History Error:", error);
    res.status(500).json({ message: "Server error fetching ride history." });
  }
};

// @route   GET /api/rides/driver/history
// @desc    Get ride history for the logged-in driver
// @access  Private
exports.getDriverHistory = async (req, res) => {
  try {
    const userId = BigInt(req.user.userId || req.user.id);

    // 1. Find the Driver profile linked to this User
    const driver = await prisma.driver.findUnique({
      where: { user_id: userId },
    });
    if (!driver)
      return res.status(404).json({ message: "Driver profile not found." });

    // 2. Fetch all rides assigned to this Driver
    const rides = await prisma.ride.findMany({
      where: { driver_id: driver.id },
      orderBy: { requested_at: "desc" },
      include: {
        rider: { select: { first_name: true, last_name: true } },
      },
    });

    // 3. Convert BigInts to strings safely
    const formattedRides = rides.map((ride) => ({
      ...ride,
      id: ride.id.toString(),
      rider_id: ride.rider_id.toString(),
      driver_id: ride.driver_id.toString(),
    }));

    res.status(200).json(formattedRides);
  } catch (error) {
    console.error("Get Driver History Error:", error);
    res.status(500).json({ message: "Server error fetching driver history." });
  }
};
