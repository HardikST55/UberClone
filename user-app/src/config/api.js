// File: src/config/api.js | Version: v1.0 | Phase: 3
// Description: Centralized API configuration for the frontend.
// IMPORTANT: Update LOCAL_IP if your computer's Wi-Fi IP address changes.

const LOCAL_IP = '192.168.0.106'; // Your current computer IP
const PORT = '5000';

export const API_BASE_URL = `http://${LOCAL_IP}:${PORT}/api`;