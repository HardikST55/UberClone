// File: src/sockets/socketHandler.js | Version: v1.1 | Phase: 4
// Description: Handles real-time WebSocket connections for ride tracking and acceptance.

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log(`New WebSocket connection established: ${socket.id}`);

    // 1. Driver or Rider joins a specific "room" dedicated to their ride
    socket.on("join_ride", (rideId) => {
      socket.join(rideId.toString());
      console.log(`Socket ${socket.id} joined ride room: ${rideId}`);
    });

    // 👇 2. NEW: Relay the driver's acceptance to the Rider waiting in the room
    socket.on("ride_accepted", (data) => {
      console.log(`🚖 Driver ${data.driverId} accepted Ride ${data.rideId}`);
      // Broadcast this exact data to the Rider waiting in the specific ride room
      io.to(data.rideId.toString()).emit("ride_accepted", data);
    });

    // 3. Driver sends a stream of location updates
    socket.on("update_location", (data) => {
      const { rideId, latitude, longitude } = data;
      // Server instantly broadcasts those coordinates to the Rider in the same room
      socket
        .to(rideId.toString())
        .emit("driver_location_updated", { latitude, longitude });
    });

    socket.on("disconnect", () => {
      console.log(`WebSocket disconnected: ${socket.id}`);
    });
  });
};
