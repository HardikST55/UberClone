// File: src/screens/HomeScreen.js | Version: v2.2 | Phase: 6
// Description: Robust WebSocket integration with REAL Live GPS and Wake-up Sync for the Rider.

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
import { registerForPushNotificationsAsync } from "../utils/notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Map from "../components/Map";
import LocationSearch from "../components/LocationSearch";
import { API_BASE_URL } from "../config/api";
import { socket } from "../utils/socket";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications"; // <-- ADDED: Listen for taps!

export default function HomeScreen() {
  const [destination, setDestination] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);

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

  // --- 1. PUSH NOTIFICATION SETUP ---
  useEffect(() => {
    const setupNotifications = async () => {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        try {
          const userToken = await AsyncStorage.getItem("userToken");
          const response = await fetch(`${API_BASE_URL}/auth/fcm-token`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${userToken}`,
            },
            body: JSON.stringify({ fcm_token: token }),
          });
        } catch (err) {
          console.error("❌ Failed to reach backend:", err);
        }
      }
    };
    setupNotifications();
  }, []);

  // --- 2. FETCH RIDE STATUS (WAKE UP CALL) ---
  const syncRideStatus = async (rideId) => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      const response = await fetch(`${API_BASE_URL}/rides/${rideId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const ride = await response.json();
        if (ride.status === "ACCEPTED") {
          console.log("🔔 Woke up and found ride was ACCEPTED!");
          setRideStatus("ACCEPTED");
          setCurrentRideId(ride.id);

          // Re-join the socket room just in case we disconnected while asleep!
          socket.connect();
          socket.emit("join_ride", ride.id);
        }
      }
    } catch (error) {
      console.error("Failed to sync ride status:", error);
    }
  };

  // --- 3. NOTIFICATION TAP LISTENER ---
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;
        console.log("👆 Rider tapped notification! Ride ID:", data?.rideId);

        if (data?.rideId) {
          syncRideStatus(data.rideId);
        }
      },
    );

    return () => subscription.remove();
  }, []);

  // --- 4. FETCH INITIAL RIDER LOCATION ---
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
      let location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      });
    })();
  }, []);

  // --- 5. SOCKET LISTENERS ---
  useEffect(() => {
    socket.on("connect", () =>
      console.log("✅ Socket Connected! ID:", socket.id),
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
      socket.off("ride_accepted");
      socket.off("driver_location_updated");
      // Intentionally not disconnecting here so the app keeps tracking when navigating screens
    };
  }, []);

  const handleRequestRide = async () => {
    if (!destination || !currentLocation) return;

    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) {
        showAlert("Authentication Error", "Please log in to request a ride.");
        return;
      }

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
        <Map driverLocation={driverLocation} pickupLocation={currentLocation} />
      </View>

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
