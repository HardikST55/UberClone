// File: src/sockets/socketHandler.js | Version: v1.3 | Phase: 6
// Description: Secure real-time WebSocket connections and Auto-Offline cleanup.

const prisma = require("../config/prisma");
const jwt = require("jsonwebtoken");

// Memory map to track which socket belongs to which driver user
const activeDrivers = new Map();

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log(`New WebSocket connection established: ${socket.id}`);

    // 👇 1. SECURE REGISTRATION: Decode the JWT on the server
    socket.on("register_driver", (token) => {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id || decoded.userId;

        console.log(
          `✅ Driver (User ID: ${userId}) securely registered to socket ${socket.id}`,
        );
        activeDrivers.set(socket.id, BigInt(userId));
      } catch (err) {
        console.error(
          "❌ Socket auth error: Invalid token sent for registration",
        );
      }
    });

    socket.on("join_ride", (rideId) => {
      socket.join(rideId.toString());
      console.log(`Socket ${socket.id} joined ride room: ${rideId}`);
    });

    socket.on("ride_accepted", (data) => {
      console.log(`🚖 Driver ${data.driverId} accepted Ride ${data.rideId}`);
      io.to(data.rideId.toString()).emit("ride_accepted", data);
    });

    socket.on("update_location", (data) => {
      const { rideId, latitude, longitude } = data;
      socket
        .to(rideId.toString())
        .emit("driver_location_updated", { latitude, longitude });
    });

    // 👇 2. The "App Killed" Cleanup Logic
    socket.on("disconnect", async () => {
      console.log(`WebSocket disconnected: ${socket.id}`);

      if (activeDrivers.has(socket.id)) {
        const userId = activeDrivers.get(socket.id);
        try {
          await prisma.driver.updateMany({
            where: { user_id: userId },
            data: { is_online: false },
          });
          console.log(
            `🔌 Driver (User ID: ${userId}) auto-marked OFFLINE due to app closure.`,
          );
        } catch (error) {
          console.error("Error auto-offlining driver:", error);
        }
        activeDrivers.delete(socket.id);
      }
    });
  });
};
