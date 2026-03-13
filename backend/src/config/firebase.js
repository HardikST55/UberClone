// File: src/config/firebase.js | Version: v1.0 | Phase: 6
// Description: Initialization of Firebase Admin SDK for Push Notifications.

const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

console.log("🔥 Firebase Admin initialized successfully");

module.exports = admin;