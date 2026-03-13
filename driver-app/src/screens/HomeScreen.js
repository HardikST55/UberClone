// File: src/screens/HomeScreen.js | Version: v1.5 | Phase: 6
// Description: Driver Dashboard with WebSockets, Live GPS, and Push Notification Sync.

import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
  Dimensions,
  Alert,
} from "react-native";
// 👇 Fixed: Using the modern SafeAreaView to prevent Expo warnings
import { SafeAreaView } from "react-native-safe-area-context";
import Map from "../components/Map";
import { registerForPushNotificationsAsync } from "../utils/notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/api";
import socket from "../utils/socket";
import * as Location from "expo-location";
// 👇 Fixed: Added Expo Notifications to listen for physical taps
import * as Notifications from "expo-notifications";

export default function HomeScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [incomingRide, setIncomingRide] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [locationSubscription, setLocationSubscription] = useState(null);

  const showAlert = (title, message) => {
    if (Platform.OS === "web") window.alert(`${title}\n\n${message}`);
    else Alert.alert(title, message);
  };

  // --- 1. PUSH NOTIFICATION SETUP ---
  useEffect(() => {
    const setupNotifications = async () => {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        try {
          const userToken = await AsyncStorage.getItem("driverToken");
          const response = await fetch(`${API_BASE_URL}/auth/fcm-token`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${userToken}`,
            },
            body: JSON.stringify({ fcm_token: token }),
          });
          if (!response.ok) {
            console.error("❌ Backend rejected the token");
          } else {
            console.log("✅ Push token successfully saved to Neon DB!");
          }
        } catch (err) {
          console.error("❌ Failed to reach backend:", err);
        }
      }
    };
    setupNotifications();
  }, []);

  // --- 2. FETCH MISSED RIDES (THE "WAKE UP" CALL) ---
  const fetchPendingRide = async () => {
    try {
      const token = await AsyncStorage.getItem("driverToken");
      const response = await fetch(`${API_BASE_URL}/rides/available`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const rides = await response.json();
        if (rides.length > 0) {
          console.log("🔔 Found a missed ride request!");
          setIncomingRide(rides[0]); // Show the popup for the first available ride
        } else {
          console.log("No pending rides found.");
        }
      }
    } catch (error) {
      console.error("Failed to fetch missed rides:", error);
    }
  };

  // --- 3. NOTIFICATION TAP LISTENER ---
  useEffect(() => {
    // This fires ONLY when the user physically taps the banner
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;
        console.log("👆 User tapped notification! Ride ID:", data?.rideId);

        // The app woke up from a tap, fetch what we missed!
        fetchPendingRide();
      },
    );

    return () => subscription.remove();
  }, []);

  // --- 4. SAFETY NET: Kill GPS if app is closed ---
  useEffect(() => {
    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [locationSubscription]);

  // --- 5. INITIAL DRIVER LOCATION ---
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      let location = await Location.getCurrentPositionAsync({});
      setDriverLocation({
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      });
    })();
  }, []);

  // --- 6. SOCKET LISTENER (For when app is open) ---
  useEffect(() => {
    if (!socket) return;
    const handleNewRide = (rideData) => {
      console.log("🔔 INCOMING RIDE REQUEST VIA SOCKET:", rideData);
      setIncomingRide(rideData);
    };
    socket.on("new_ride_request", handleNewRide);
    return () => {
      socket.off("new_ride_request", handleNewRide);
    };
  }, []);

  // --- 7. TOGGLE ONLINE STATUS ---
  const toggleOnlineStatus = async () => {
    setIsLoading(true);
    const newStatus = !isOnline;

    try {
      const token = await AsyncStorage.getItem("driverToken");
      if (!token) {
        showAlert("Auth Error", "Please log in again.");
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/drivers/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ is_online: newStatus }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsOnline(data.is_online);

        if (data.is_online) {
          socket.connect();
          console.log("📡 Socket connected: Listening for rides...");
          // 🚨 WAKE UP CHECK: Check if a ride came in right before we went online
          fetchPendingRide();
        } else {
          socket.disconnect();
          setIncomingRide(null);
          if (locationSubscription) {
            locationSubscription.remove();
            setLocationSubscription(null);
          }
          setActiveRide(null);
          setDriverLocation(null);
          console.log("🔌 Socket disconnected.");
        }
      } else {
        showAlert("Update Failed", data.message || "Could not update status.");
      }
    } catch (error) {
      console.error("Status Toggle Error:", error);
      showAlert("Network Error", "Could not reach the server.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- 8. ACCEPT RIDE ---
  const acceptRide = async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem("driverToken");
      const response = await fetch(
        `${API_BASE_URL}/rides/${incomingRide.id}/accept`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = await response.json();

      if (response.ok) {
        showAlert("Ride Accepted!", "Starting GPS tracking...");
        setActiveRide(incomingRide);
        setIncomingRide(null);

        socket.emit("ride_accepted", {
          rideId: incomingRide.id,
          driverId: data.ride.driver_id,
        });

        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          showAlert("Permission Denied", "We need your location to route you!");
          setIsLoading(false);
          return;
        }

        const sub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, distanceInterval: 10 },
          (location) => {
            const { latitude, longitude } = location.coords;
            setDriverLocation({ lat: latitude, lng: longitude });
            socket.emit("update_location", {
              rideId: incomingRide.id,
              latitude: latitude,
              longitude: longitude,
            });
          },
        );
        setLocationSubscription(sub);
      } else {
        showAlert("Acceptance Failed", data.message);
        setIncomingRide(null);
      }
    } catch (error) {
      console.error("Accept Ride Error:", error);
      showAlert("Network Error", "Could not reach the server.");
    } finally {
      setIsLoading(false);
    }
  };

  const declineRide = () => {
    console.log("Ride Declined.");
    setIncomingRide(null);
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapWrapper}>
        <Map
          driverLocation={driverLocation}
          pickupLocation={
            activeRide
              ? {
                  lat: parseFloat(activeRide.pickup_lat),
                  lng: parseFloat(activeRide.pickup_lng),
                }
              : null
          }
        />
      </View>

      <SafeAreaView style={styles.headerContainer} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.headerText}>
            Status:{" "}
            <Text style={{ color: isOnline ? "#059669" : "#EF4444" }}>
              {isOnline ? "ONLINE" : "OFFLINE"}
            </Text>
          </Text>
        </View>
      </SafeAreaView>

      {/* INCOMING RIDE OVERLAY */}
      {incomingRide && (
        <View style={styles.incomingContainer}>
          <Text style={styles.incomingTitle}>🚨 NEW RIDE REQUEST 🚨</Text>
          <Text style={styles.rideDetail}>
            Fare Estimate:{" "}
            <Text style={{ fontWeight: "bold", color: "#059669" }}>
              ${incomingRide.fare_amount || "15.00"}
            </Text>
          </Text>
          <Text style={styles.rideDetail}>
            Pickup Lat: {incomingRide.pickup_lat?.toString().substring(0, 7)}...
          </Text>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionButton, styles.declineButton]}
              onPress={declineRide}
            >
              <Text style={styles.actionText}>DECLINE</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={acceptRide}
            >
              <Text style={styles.actionText}>ACCEPT</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Bottom Control Panel */}
      <View style={styles.bottomPanel}>
        <Text style={styles.statusMessage}>
          {isOnline
            ? "Waiting for ride requests..."
            : "You are currently offline."}
        </Text>

        <TouchableOpacity
          disabled={isLoading || incomingRide !== null}
          style={[
            styles.toggleButton,
            isOnline ? styles.offlineButton : styles.onlineButton,
            (isLoading || incomingRide) && { opacity: 0.5 },
          ]}
          onPress={toggleOnlineStatus}
        >
          <Text style={styles.toggleButtonText}>
            {isOnline ? "GO OFFLINE" : "GO ONLINE"}
          </Text>
        </TouchableOpacity>
      </View>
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
  headerContainer: {
    position: "absolute",
    width: "100%",
    zIndex: 10,
    alignItems: "center",
    // Handled by safe-area-context now, padding removed
  },
  header: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    marginTop: 10,
  },
  headerText: { fontSize: 16, fontWeight: "bold" },
  bottomPanel: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#fff",
    padding: 25,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    zIndex: 20,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    alignItems: "center",
  },
  statusMessage: { fontSize: 16, color: "#666", marginBottom: 15 },
  toggleButton: {
    width: "100%",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  onlineButton: { backgroundColor: "#059669" },
  offlineButton: { backgroundColor: "#EF4444" },
  toggleButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  incomingContainer: {
    position: "absolute",
    top: "30%",
    alignSelf: "center",
    width: "85%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    zIndex: 30,
    elevation: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    borderWidth: 2,
    borderColor: "#059669",
  },
  incomingTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    color: "#000",
  },
  rideDetail: {
    fontSize: 16,
    color: "#444",
    marginBottom: 8,
    textAlign: "center",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  declineButton: { backgroundColor: "#EF4444" },
  acceptButton: { backgroundColor: "#059669" },
  actionText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
