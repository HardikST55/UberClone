// File: src/screens/HomeScreen.js | Version: v2.5 | Phase: 6
// Description: Robust WebSocket integration with REAL Live GPS, Wake-up Sync, Settings, and Logout capabilities.

import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  Dimensions,
  Platform,
  Modal,
} from "react-native";
import { registerForPushNotificationsAsync } from "../utils/notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Map from "../components/Map";
import LocationSearch from "../components/LocationSearch";
import { API_BASE_URL } from "../config/api";
import { socket } from "../utils/socket";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen({ navigation }) {
  const [destination, setDestination] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);

  const [rideStatus, setRideStatus] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [currentRideId, setCurrentRideId] = useState(null);

  const [showCancelMenu, setShowCancelMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const resetRideState = () => {
    setRideStatus(null);
    setCurrentRideId(null);
    setDriverLocation(null);
    setDestination(null);
    setShowCancelMenu(false);
  };

  const showAlert = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // --- NEW: WEB-SAFE LOGOUT & SOCKET CLEANUP ---
  const handleLogout = async () => {
    const performLogout = async () => {
      socket.disconnect(); // Prevent ghost connections
      await AsyncStorage.removeItem("userToken");
      navigation.replace("Login");
    };

    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to log out?")) performLogout();
    } else {
      Alert.alert("Logout", "Are you sure you want to log out?", [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: performLogout },
      ]);
    }
  };

  // --- 1. PUSH NOTIFICATION SETUP ---
  useEffect(() => {
    const setupNotifications = async () => {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        try {
          const userToken = await AsyncStorage.getItem("userToken");
          await fetch(`${API_BASE_URL}/auth/fcm-token`, {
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
          setRideStatus("ACCEPTED");
          setCurrentRideId(ride.id);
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
        if (data?.rideId) syncRideStatus(data.rideId);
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
    socket.on("connect", () => console.log("✅ Socket Connected!"));
    socket.on("ride_accepted", () => {
      setRideStatus("ACCEPTED");
      showAlert("Driver Found!", "Your driver is en route to your location.");
    });
    socket.on("driver_location_updated", (data) => {
      setDriverLocation({ lat: data.latitude, lng: data.longitude });
    });
    socket.on("ride_started", () => {
      setRideStatus("STARTED");
      showAlert("You're in!", "Heading to your destination.");
    });
    socket.on("ride_cancelled", (data) => {
      resetRideState();
      showAlert(
        "Ride Cancelled",
        `The driver cancelled the ride. Reason: ${data.reason}`,
      );
    });
    socket.on("ride_completed", () => {
      resetRideState();
      showAlert("Arrived!", "You have reached your destination.");
    });

    return () => {
      socket.off("connect");
      socket.off("ride_accepted");
      socket.off("driver_location_updated");
      socket.off("ride_started");
      socket.off("ride_cancelled");
      socket.off("ride_completed");
    };
  }, []);

  // --- REQUEST RIDE ---
  const handleRequestRide = async () => {
    if (!destination || !currentLocation) return;
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token)
        return showAlert(
          "Authentication Error",
          "Please log in to request a ride.",
        );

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
      showAlert("Network Error", "Could not connect to the backend server.");
    }
  };

  // --- CANCEL RIDE (USER) ---
  const handleCancelRide = async (reason) => {
    setShowCancelMenu(false);
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem("userToken");
      const response = await fetch(
        `${API_BASE_URL}/rides/${currentRideId}/cancel`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reason }),
        },
      );

      if (response.ok) {
        resetRideState();
        showAlert("Ride Cancelled", "You can search for a new ride now.");
      } else {
        showAlert("Error", "Could not cancel ride.");
      }
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
  };

  return (
    <View style={styles.container}>
      {!rideStatus && (
        <LocationSearch onLocationSelect={(loc) => setDestination(loc)} />
      )}

      {/* --- NEW: DRIVER-APP STYLE TOP HEADER --- */}
      <SafeAreaView style={styles.headerContainer} pointerEvents="box-none">
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => navigation.navigate("Settings")}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <View style={styles.mapWrapper}>
        <Map driverLocation={driverLocation} pickupLocation={currentLocation} />
      </View>

      {/* USER CANCELLATION MODAL */}
      <Modal transparent={true} visible={showCancelMenu} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Cancel Ride</Text>
            <Text style={styles.modalSub}>Please select a reason:</Text>
            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => handleCancelRide("test")}
            >
              <Text style={styles.modalOptionText}>Test</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => handleCancelRide("develop")}
            >
              <Text style={styles.modalOptionText}>Develop</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalOption, styles.modalCloseBtn]}
              onPress={() => setShowCancelMenu(false)}
            >
              <Text style={[styles.modalOptionText, { color: "#000" }]}>
                Go Back
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
            {rideStatus === "SEARCHING" && "Finding your driver..."}
            {rideStatus === "ACCEPTED" && "Driver is on the way!"}
            {rideStatus === "STARTED" && "Driving to destination..."}
          </Text>

          {rideStatus === "ACCEPTED" && (
            <View style={styles.driverInfoCard}>
              <Text style={{ fontWeight: "bold" }}>Your Driver</Text>
              <Text>License: TBD</Text>
            </View>
          )}

          {driverLocation && rideStatus !== "SEARCHING" && (
            <Text style={styles.driverCoords}>
              Driver Location: {driverLocation.lat.toFixed(4)},{" "}
              {driverLocation.lng.toFixed(4)}
            </Text>
          )}

          {(rideStatus === "SEARCHING" || rideStatus === "ACCEPTED") && (
            <TouchableOpacity
              style={[
                styles.requestButton,
                { backgroundColor: "#EF4444", marginTop: 15 },
              ]}
              onPress={() => setShowCancelMenu(true)}
              disabled={isLoading}
            >
              <Text style={styles.requestButtonText}>
                {isLoading ? "Cancelling..." : "Cancel Ride"}
              </Text>
            </TouchableOpacity>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "80%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  modalSub: { fontSize: 14, color: "#666", marginBottom: 20 },
  modalOption: {
    width: "100%",
    padding: 15,
    backgroundColor: "#EF4444",
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  modalOptionText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  modalCloseBtn: { backgroundColor: "#E5E7EB" },

  // --- NEW: Header Styles ---
  headerContainer: {
    position: "absolute",
    top: 0,
    width: "100%",
    zIndex: 10,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 40 : 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoutBtn: {
    backgroundColor: "#1F2937",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  logoutText: { color: "#fff", fontWeight: "bold" },
  settingsButton: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 30,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  settingsIcon: { fontSize: 24 },
});
