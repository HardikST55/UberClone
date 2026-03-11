// File: src/utils/socket.js | Version: v1.0 | Phase: 4
// Description: Centralized WebSocket manager for the Driver App.

import { io } from 'socket.io-client';
import { Platform } from 'react-native';

// UPDATE THIS to match the IP address you used in api.js!
const LOCAL_IP = '192.168.29.31'; 
const PORT = '5000';

const HOST = Platform.OS === 'web' ? 'localhost' : LOCAL_IP;
const SOCKET_URL = `http://${HOST}:${PORT}`;

// autoConnect: false is CRITICAL. 
// We ONLY want the socket to connect when the driver presses "GO ONLINE".
const socket = io(SOCKET_URL, {
  autoConnect: false, 
});

export default socket;