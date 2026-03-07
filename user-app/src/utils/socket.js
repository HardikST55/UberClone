// File: src/utils/socket.js | Version: v1.0 | Phase: 3
// Description: Centralized WebSocket connection manager.

import { io } from 'socket.io-client';
import { API_BASE_URL } from '../config/api';

// Extract the base URL (Remove '/api' from the end of our API_BASE_URL)
const SOCKET_URL = API_BASE_URL.replace('/api', '');

// Initialize the socket but do NOT connect automatically. 
// We only want to connect when the user actually requests a ride to save battery.
export const socket = io(SOCKET_URL, {
  autoConnect: false,
});