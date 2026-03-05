// File: src/index.js | Version: v1.2 | Phase: 2
// Description: Main entry point for the backend Express server.


const express = require('express');
const cors = require('cors');
const path = require('path');

// robustly points exactly to backend/.env regardless of where the terminal is running
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

const authRoutes = require('./routes/authRoutes');
const rideRoutes = require('./routes/rideRoutes');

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
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});