// File: src/config/api.js | Version: v1.1 | Phase: 4
// Description: Smart API configuration handling both Web and Mobile environments.

import { Platform } from 'react-native';

// UPDATE THIS to your computer's current Wi-Fi/Hotspot IPv4 address!
const LOCAL_IP = '192.168.29.81'; 
const PORT = '5000';

// Dynamically choose the host based on where the app is running
const HOST = Platform.OS === 'web' ? 'localhost' : LOCAL_IP;

export const API_BASE_URL = `http://${HOST}:${PORT}/api`;