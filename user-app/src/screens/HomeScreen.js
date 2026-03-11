// File: src/screens/HomeScreen.js | Version: v2.0 | Phase: 4
// Description: Robust WebSocket integration with REAL Live GPS for the Rider.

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
import * as Location from "expo-location"; // <-- ADDED: Location Library

export default function HomeScreen() {
  const [destination, setDestination] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null); // <-- ADDED: Real GPS State

  // States for Live Tracking
  const [rideStatus, setRideStatus] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [currentRideId, setCurrentRideId] = useState(null);

  const showAlert = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // --- FETCH INITIAL RIDER LOCATION ---
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        showAlert(
          "Permission Denied",
          "We need your location to find nearby drivers.",
        );
        return;
      }

      // Grab the physical GPS coordinates of the Rider
      let location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      });
    })();
  }, []);

  // --- SOCKET LISTENERS ---
  useEffect(() => {
    socket.on("connect", () =>
      console.log("✅ Socket Connected! ID:", socket.id),
    );
    socket.on("connect_error", (error) =>
      console.log("❌ Socket Error:", error.message),
    );

    socket.on("ride_accepted", (data) => {
      console.log("🎉 Driver Accepted! Data:", data);
      setRideStatus("ACCEPTED");
      showAlert("Driver Found!", "Your driver is en route to your location.");
    });

    socket.on("driver_location_updated", (data) => {
      console.log("📍 Driver moved!", data);
      setDriverLocation({ lat: data.latitude, lng: data.longitude });
    });

    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.off("ride_accepted");
      socket.off("driver_location_updated");
      socket.disconnect();
    };
  }, []);

  const handleRequestRide = async () => {
    if (!destination) return;

    // Ensure we actually have the GPS lock before requesting!
    if (!currentLocation) {
      showAlert(
        "Locating...",
        "Still fetching your GPS signal. Please wait a second.",
      );
      return;
    }

    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) {
        showAlert("Authentication Error", "Please log in to request a ride.");
        return;
      }

      // 👇 WE NOW SEND THE REAL GPS COORDINATES TO THE DATABASE! 👇
      const response = await fetch(`${API_BASE_URL}/rides/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          pickup_lat: currentLocation.lat,
          pickup_lng: currentLocation.lng,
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
        {/* Pass the real GPS location as the pickup pin! */}
        <Map driverLocation={driverLocation} pickupLocation={currentLocation} />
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
            {rideStatus === "SEARCHING"
              ? "Finding your driver..."
              : "Driver is on the way!"}
          </Text>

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
