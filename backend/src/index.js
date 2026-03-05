// File: src/index.js | Version: v1.3 | Phase: 2
// Description: Main entry point for the backend Express server with WebSockets.

const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http'); // Required for WebSockets
const { Server } = require('socket.io'); // Import Socket.io

// robustly points exactly to backend/.env regardless of where the terminal is running
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const authRoutes = require('./routes/authRoutes');
const rideRoutes = require('./routes/rideRoutes');
const socketHandler = require('./sockets/socketHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// --- INITIALIZE WEBSOCKET SERVER ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all connections for MVP
    methods: ['GET', 'POST']
  }
});

// Attach socket events
socketHandler(io);

// --- MIDDLEWARE (Must be defined first) ---
app.use(cors());
app.use(express.json()); // Parses incoming JSON requests

// --- ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);

// Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'UberClone API is running!' });
});

// --- START SERVER ---
// IMPORTANT: We now use server.listen instead of app.listen!
server.listen(PORT, () => {
    console.log(`Server & WebSockets running on http://localhost:${PORT}`);
});