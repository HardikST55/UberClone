// File: src/config/api.js | Version: v1.1 | Phase: 5
// Description: Smart API configuration handling both PC and Mobile browsers.

// UPDATE THIS to your computer's current Wi-Fi/Hotspot IPv4 address!
const LOCAL_IP = '192.168.29.81'; 
const PORT = '5000';

// In pure React (Web), we check the browser's current URL instead of Platform.OS
const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// If you access via PC, use localhost. If you access via phone browser, use the LOCAL_IP.
const HOST = isLocalhost ? 'localhost' : LOCAL_IP;

const API_BASE_URL = `http://${HOST}:${PORT}/api`;

export default API_BASE_URL;