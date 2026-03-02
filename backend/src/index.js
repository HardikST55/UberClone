// File: src/index.js | Version: v1.0 | Phase: 1
// Description: Main entry point for the backend Express server.


const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: '../.env' }); // Adjusted path since .env is one level up from src

const app = express();
const PORT = process.env.PORT || 5000;

const authRoutes = require('./routes/authRoutes');

// Middleware
app.use(cors());
app.use(express.json()); // Parses incoming JSON requests

// Define Routes
app.use('/api/auth', authRoutes);

// Basic Health Check Route
// Confirms the server is running and accessible
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'UberClone API is running!' });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});