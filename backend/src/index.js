// File: src/index.js | Version: v1.6 | Phase: 2
// Description: Main entry point for the backend Express server with WebSockets.

const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http"); // Required for WebSockets
const { Server } = require("socket.io"); // Import Socket.io
// const path = require('path');

// robustly points exactly to backend/.env regardless of where the terminal is running
require("dotenv").config({ path: path.join(__dirname, "../.env") });

// Import Routes
const authRoutes = require("./routes/authRoutes");
const rideRoutes = require("./routes/rideRoutes");
const driverRoutes = require("./routes/driverRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");

// Import Socket Handler
const socketHandler = require("./sockets/socketHandler");

const app = express();

// --- INITIALIZE WEBSOCKET SERVER ---
const server = http.createServer(app);

// Initialize Socket.io with aggressive mobile timeouts
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all connections for MVP
    methods: ["GET", "POST"],
  },
  pingTimeout: 10000, // 10 seconds: Drop connection if phone doesn't reply in 10s
  pingInterval: 5000, // 5 seconds: Send a hidden "Are you there?" ping every 5s
});

app.set("io", io); // This makes the socket radio available globally to all your routes!

// --- MIDDLEWARE (Must be defined first) ---
app.use(cors());
app.use(express.json()); // Parses incoming JSON requests

// --- ROUTES ---
app.use("/api/auth", authRoutes);
app.use("/api/rides", rideRoutes);
app.use("/api/users", userRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/admin", adminRoutes);

// Health Check
app.get("/api/health", (req, res) => {
  res
    .status(200)
    .json({ status: "success", message: "UberClone API is running!" });
});

// 2. Serve the 'public' folder so localhost:5000 shows the HTML simulator!
app.use(express.static(path.join(__dirname, "../public")));

// Attach socket events
socketHandler(io);

const PORT = process.env.PORT || 5000;

// --- START SERVER ---
// IMPORTANT: We now use server.listen instead of app.listen!
server.listen(PORT, () => {
  console.log(`Server & WebSockets running on http://localhost:${PORT}`);
});
