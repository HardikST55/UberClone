// File: src/screens/HomeScreen.js | Version: v1.10 | Phase: 4
// Description: Robust WebSocket integration for live driver tracking and acceptance UI states.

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

  // States for Live Tracking
  const [rideStatus, setRideStatus] = useState(null); // null, 'SEARCHING', or 'ACCEPTED'
  const [driverLocation, setDriverLocation] = useState(null);
  const [currentRideId, setCurrentRideId] = useState(null);

  // Helper function to handle web vs native alerts
  const showAlert = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Set up socket listeners globally for the screen ONCE
  useEffect(() => {
    socket.on("connect", () => {
      console.log("✅ Socket Connected! ID:", socket.id);
    });

    socket.on("connect_error", (error) => {
      console.log("❌ Socket Connection Error:", error.message);
    });

    // 👇 NEW: Listen for the Driver Acceptance event
    socket.on("ride_accepted", (data) => {
      console.log("🎉 Driver Accepted! Data:", data);
      setRideStatus("ACCEPTED");
      showAlert("Driver Found!", "Your driver is en route to your location.");
    });

    // Listen for the driver broadcasting their location
    socket.on("location_update", (locationData) => {
      console.log("📍 Driver moved!", locationData);
      setDriverLocation(locationData);
    });

    // Cleanup ONLY when the user physically leaves the Home screen
    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.off("ride_accepted"); // Clean up new listener
      socket.off("location_update");
      socket.disconnect();
    };
  }, []);

  const handleRequestRide = async () => {
    if (!destination) return;

    try {
      const token = await AsyncStorage.getItem("userToken");

      if (!token) {
        showAlert("Authentication Error", "Please log in to request a ride.");
        return;
      }

      const mockPickup = { lat: 37.7749, lng: -122.4194 };

      const response = await fetch(`${API_BASE_URL}/rides/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          pickup_lat: mockPickup.lat,
          pickup_lng: mockPickup.lng,
          drop_lat: destination.lat,
          drop_lng: destination.lng,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setDestination(null);
        setRideStatus("SEARCHING");

        const stringRoomId = String(data.ride.id);
        setCurrentRideId(stringRoomId);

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
      {!rideStatus && (
        <LocationSearch onLocationSelect={(loc) => setDestination(loc)} />
      )}

      <View style={styles.mapWrapper}>
        <Map />
      </View>

      {/* 1. Request Panel */}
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

      {/* 2. Active Ride Panel */}
      {rideStatus && (
        <View style={styles.bottomPanel}>
          <Text style={styles.rideStatusTitle}>
            {/* Using your existing conditional UI logic! */}
            {rideStatus === "SEARCHING"
              ? "Finding your driver..."
              : "Driver is on the way!"}
          </Text>

          {/* New Driver Details Block (Shows when accepted) */}
          {rideStatus === "ACCEPTED" && (
            <View style={styles.driverInfoCard}>
              <Text style={{ fontWeight: "bold" }}>Your Driver</Text>
              <Text>License: TBD</Text>
            </View>
          )}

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
  driverInfoCard: {
    backgroundColor: "#f8f9fa",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  driverCoords: { fontSize: 14, color: "#0066cc", textAlign: "center" },
});
