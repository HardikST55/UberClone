// File: src/config/api.js | Version: v1.0 | Phase: 4
// Description: Centralized API configuration for the Driver frontend.

const LOCAL_IP = '192.168.0.106'; // Update this if your PC's IP changes!
const PORT = '5000';

export const API_BASE_URL = `http://${LOCAL_IP}:${PORT}/api`;