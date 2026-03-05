// File: src/sockets/socketHandler.js | Version: v1.0 | Phase: 2
// Description: Handles real-time WebSocket connections for ride tracking.

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`New WebSocket connection established: ${socket.id}`);

    // 1. Driver or Rider joins a specific "room" dedicated to their ride
    socket.on('join_ride', (rideId) => {
      socket.join(rideId);
      console.log(`Socket ${socket.id} joined ride room: ${rideId}`);
    });

    // 2. Driver sends a stream of location updates
    socket.on('update_location', (data) => {
      const { rideId, latitude, longitude } = data;
      
      // 3. Server instantly broadcasts those coordinates to the Rider in the same room
      socket.to(rideId).emit('driver_location_updated', { latitude, longitude });
    });

    socket.on('disconnect', () => {
      console.log(`WebSocket disconnected: ${socket.id}`);
    });
  });
};