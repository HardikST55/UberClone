// File: src/screens/HomeScreen.js | Version: v1.2 | Phase: 4
// Description: Driver Dashboard with WebSockets and Incoming Ride UI.

import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  SafeAreaView,
  Platform,
  Dimensions,
} from "react-native";
import Map from "../components/Map";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/api";
import socket from "../utils/socket"; // <-- Import our new socket manager

export default function HomeScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // NEW STATE: Holds the incoming ride data when a user requests a cab
  const [incomingRide, setIncomingRide] = useState(null);

  const showAlert = (title, message) => {
    if (Platform.OS === "web") window.alert(`${title}\n\n${message}`);
    else Alert.alert(title, message);
  };

  // --- SOCKET LISTENER ---
  useEffect(() => {
    // 1. Safety Check: Prevent crash if bundler failed to load the socket
    if (!socket) {
      console.warn(
        "⚠️ Socket module is missing. Did you restart the Expo server?",
      );
      return;
    }

    // 2. Define the listener handler
    const handleNewRide = (rideData) => {
      console.log("🔔 INCOMING RIDE REQUEST:", rideData);
      setIncomingRide(rideData);
    };

    // 3. Attach listener
    socket.on("new_ride_request", handleNewRide);

    // 4. Cleanup listener on unmount
    return () => {
      socket.off("new_ride_request", handleNewRide);
    };
  }, []);

  // --- TOGGLE ONLINE STATUS ---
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
        setIsOnline(data.is_online); // Update UI only if DB update succeeds

        // --- SOCKET CONNECTION LOGIC ---
        if (data.is_online) {
          socket.connect();
          console.log("📡 Socket connected: Listening for rides...");
        } else {
          socket.disconnect();
          setIncomingRide(null); // Clear any pending rides if they go offline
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

  // --- HANDLE RIDE ACTION ---
  const acceptRide = async () => {
    console.log("Attempting to accept Ride ID:", incomingRide?.id);
    setIsLoading(true);

    try {
      const token = await AsyncStorage.getItem('driverToken');
      
      const response = await fetch(`${API_BASE_URL}/rides/${incomingRide.id}/accept`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        }
      });

      const data = await response.json();

      if (response.ok) {
        showAlert('Ride Accepted!', 'Routing to pickup location...');
        
        socket.emit('ride_accepted', {
          rideId: incomingRide.id,
          driverId: data.ride.driver_id 
        });

        setIncomingRide(null); 
      } else {
        showAlert('Acceptance Failed', data.message || 'Someone else might have accepted this ride.');
        setIncomingRide(null); 
      }
    } catch (error) {
      console.error('Accept Ride Error:', error);
      showAlert('Network Error', 'Could not reach the server.');
    } finally {
      setIsLoading(false);
    }
  };

  const declineRide = () => {
    console.log("Ride Declined.");
    setIncomingRide(null); // Hide UI, wait for the next one
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapWrapper}>
        <Map />
      </View>

      {/* Top Header */}
      <SafeAreaView style={styles.headerContainer}>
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
            Pickup Lat: {incomingRide.pickup_lat?.substring(0, 7)}...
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
          disabled={isLoading || incomingRide !== null} // Disable toggle if a ride is ringing!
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
    top: Platform.OS === "android" ? 40 : 20,
    width: "100%",
    zIndex: 10,
    alignItems: "center",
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

  // New Styles for Incoming Ride UI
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
