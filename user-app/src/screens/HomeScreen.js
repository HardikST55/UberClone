// File: src/screens/HomeScreen.js | Version: v1.9 | Phase: 3
// Description: Robust WebSocket integration for live driver tracking and UI states.

import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  Dimensions,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Map from "../components/Map";
import LocationSearch from "../components/LocationSearch";
import { API_BASE_URL } from "../config/api";
import { socket } from "../utils/socket";

export default function HomeScreen() {
  const [destination, setDestination] = useState(null);

  // New States for Live Tracking
  const [rideStatus, setRideStatus] = useState(null); // null, 'SEARCHING', or 'ACCEPTED'
  const [driverLocation, setDriverLocation] = useState(null);
  const [currentRideId, setCurrentRideId] = useState(null);

  // Set up socket listeners globally for the screen ONCE
  useEffect(() => {
    socket.on("connect", () => {
      console.log("✅ Socket Connected! ID:", socket.id);
    });

    socket.on("connect_error", (error) => {
      console.log("❌ Socket Connection Error:", error.message);
    });

    // Listen for the driver broadcasting their location
    socket.on("location_update", (locationData) => {
      console.log("📍 Driver moved!", locationData);
      setRideStatus("ACCEPTED");
      v;
      setDriverLocation(locationData);
    });

    // Cleanup ONLY when the user physically leaves the Home screen
    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.off("location_update");
      socket.disconnect();
    };
  }, []);

  // Helper function to handle web vs native alerts
  const showAlert = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleRequestRide = async () => {
    if (!destination) return;

    try {
      // 1. Retrieve the secure JWT token
      const token = await AsyncStorage.getItem("userToken");

      if (!token) {
        showAlert("Authentication Error", "Please log in to request a ride.");
        return;
      }

      // 2. Mock pickup coordinates (We will replace this with real device GPS in a later phase)
      const mockPickup = { lat: 37.7749, lng: -122.4194 };

      // 3. Send the request to the backend
      const response = await fetch(`${API_BASE_URL}/rides/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Secure the route!
        },
        body: JSON.stringify({
          pickup_lat: mockPickup.lat,
          pickup_lng: mockPickup.lng,
          drop_lat: destination.lat,
          drop_lng: destination.lng,
        }),
      });

      const data = await response.json();

      // 4. Handle the server's response
      if (response.ok) {
        // 1. Update the UI States!
        setDestination(null);
        setRideStatus("SEARCHING");

        // 2. Prepare the socket room
        const stringRoomId = String(data.ride.id);
        setCurrentRideId(stringRoomId);

        // 3. Connect to WebSockets
        socket.connect();
        console.log(`📡 Requesting to join room: ${stringRoomId}`);
        socket.emit("join_ride", stringRoomId);
      } else {
        showAlert(
          "Request Failed",
          data.message || "Could not request the ride.",
        );
      }
    } catch (error) {
      console.error("Ride Request Error:", error);
      showAlert("Network Error", "Could not connect to the backend server.");
    }
  };

  return (
    <View style={styles.container}>
      {/* Conditionally hide the search bar if we are currently in a ride */}
      {!rideStatus && (
        <LocationSearch onLocationSelect={(loc) => setDestination(loc)} />
      )}

      <View style={styles.mapWrapper}>
        <Map />
      </View>

      {/* --- UI OVERLAYS --- */}

      {/* 1. Request Panel (Shows when a destination is picked but no ride is active) */}
      {destination && !rideStatus && (
        <View style={styles.bottomPanel}>
          <Text style={styles.destinationTitle}>To: {destination.name}</Text>
          <TouchableOpacity
            style={styles.requestButton}
            onPress={handleRequestRide}
          >
            <Text style={styles.requestButtonText}>Request UberClone</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 2. Active Ride Panel (Shows the "Finding Driver" and Live Coordinates) */}
      {rideStatus && (
        <View style={styles.bottomPanel}>
          <Text style={styles.rideStatusTitle}>
            {rideStatus === "SEARCHING"
              ? "Finding your driver..."
              : "Driver is on the way!"}
          </Text>

          {driverLocation && (
            <Text style={styles.driverCoords}>
              Driver Location: {driverLocation.lat.toFixed(4)},{" "}
              {driverLocation.lng.toFixed(4)}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    height: Platform.OS === "web" ? "100vh" : Dimensions.get("window").height,
  },
  mapWrapper: { ...StyleSheet.absoluteFillObject, zIndex: 1 },
  bottomPanel: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 20,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  destinationTitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 10,
    textAlign: "center",
  },
  requestButton: {
    backgroundColor: "#000",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  requestButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  rideStatusTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  driverCoords: { fontSize: 14, color: "#0066cc", textAlign: "center" },
});
