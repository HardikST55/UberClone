// File: src/screens/HomeScreen.js | Version: v1.9 | Phase: 6
// Description: Driver Dashboard with Picked Up Phase, Cancellations, & Background Cleanup.

import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
  Dimensions,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Map from "../components/Map";
import { registerForPushNotificationsAsync } from "../utils/notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/api";
import socket from "../utils/socket";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

// --- OVERRIDE FOREGROUND NOTIFICATIONS ---
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function HomeScreen({ navigation }) {
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [incomingRide, setIncomingRide] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [locationSubscription, setLocationSubscription] = useState(null);

  // Advanced Lifecycle States
  const [showCancelMenu, setShowCancelMenu] = useState(false);
  const [ridePhase, setRidePhase] = useState(null); // 'ACCEPTED' or 'STARTED'

  const showAlert = (title, message) => {
    if (Platform.OS === "web") window.alert(`${title}\n\n${message}`);
    else Alert.alert(title, message);
  };

  // --- PUSH NOTIFICATION & WAKE-UP SETUP ---
  useEffect(() => {
    const setupNotifications = async () => {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        try {
          const userToken = await AsyncStorage.getItem("driverToken");
          await fetch(`${API_BASE_URL}/auth/fcm-token`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${userToken}`,
            },
            body: JSON.stringify({ fcm_token: token }),
          });
        } catch (err) {
          console.error("❌ Failed to sync token");
        }
      }
    };
    setupNotifications();
  }, []);

  const fetchPendingRide = async () => {
    try {
      const token = await AsyncStorage.getItem("driverToken");
      const response = await fetch(`${API_BASE_URL}/rides/available`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const rides = await response.json();
        if (rides.length > 0) setIncomingRide(rides[0]);
      }
    } catch (error) {
      console.error("Failed to fetch missed rides:", error);
    }
  };

  // --- NOTIFICATION LISTENERS ---
  useEffect(() => {
    const tapSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("👆 Notification tapped!");
        fetchPendingRide();
      });

    const foregroundSubscription =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("📥 Invisible Foreground Push Received! Triggering UI...");
        fetchPendingRide();
      });

    return () => {
      tapSubscription.remove();
      foregroundSubscription.remove();
    };
  }, []);

  // --- LOCATION SETUP ---
  useEffect(() => {
    return () => {
      if (locationSubscription) locationSubscription.remove();
    };
  }, [locationSubscription]);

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

  // --- SOCKET LISTENERS & REGISTRATION ---
  useEffect(() => {
    if (!socket) return;

    const handleConnect = async () => {
      console.log("✅ Socket Connected! Registering with backend...");
      const token = await AsyncStorage.getItem("driverToken");
      if (token) {
        socket.emit("register_driver", token);
      }
    };

    const handleNewRide = (rideData) => setIncomingRide(rideData);

    socket.on("connect", handleConnect);
    socket.on("new_ride_request", handleNewRide);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("new_ride_request", handleNewRide);
    };
  }, []);

  // --- LOGOUT LOGIC ---
  const handleLogout = async () => {
    try {
      const token = await AsyncStorage.getItem("driverToken");
      if (token && isOnline) {
        await fetch(`${API_BASE_URL}/drivers/status`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ is_online: false }),
        });
      }
    } catch (e) {
      console.error(e);
    }

    socket.disconnect();
    if (locationSubscription) locationSubscription.remove();
    await AsyncStorage.removeItem("driverToken");

    if (navigation) {
      navigation.replace("Login");
    } else {
      showAlert("Logged Out", "Please restart the app.");
    }
  };

  // --- TOGGLE ONLINE STATUS ---
  const toggleOnlineStatus = async () => {
    setIsLoading(true);
    const newStatus = !isOnline;

    try {
      const token = await AsyncStorage.getItem("driverToken");
      if (!token) return showAlert("Auth Error", "Please log in again.");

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
          fetchPendingRide();
        } else {
          socket.disconnect();
          setIncomingRide(null);
          if (locationSubscription) {
            locationSubscription.remove();
            setLocationSubscription(null);
          }
          setActiveRide(null);
          setRidePhase(null);
          setDriverLocation(null);
        }
      } else {
        showAlert("Update Failed", data.message);
      }
    } catch (error) {
      showAlert("Network Error", "Could not reach the server.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- ACCEPT RIDE ---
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
        setActiveRide(incomingRide);
        setIncomingRide(null);
        setRidePhase("ACCEPTED"); // Set initial phase
        socket.emit("ride_accepted", {
          rideId: incomingRide.id,
          driverId: data.ride.driver_id,
        });

        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const sub = await Location.watchPositionAsync(
            { accuracy: Location.Accuracy.High, distanceInterval: 10 },
            (location) => {
              const { latitude, longitude } = location.coords;
              setDriverLocation({ lat: latitude, lng: longitude });
              socket.emit("update_location", {
                rideId: incomingRide.id,
                latitude,
                longitude,
              });
            },
          );
          setLocationSubscription(sub);
        }
      }
    } catch (error) {
      showAlert("Network Error", "Could not reach the server.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- CANCEL RIDE ---
  const handleCancelRide = async (reason) => {
    setShowCancelMenu(false);
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem("driverToken");
      const response = await fetch(
        `${API_BASE_URL}/rides/${activeRide.id}/cancel`,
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
        setActiveRide(null);
        setRidePhase(null); // Clear phase
        if (locationSubscription) {
          locationSubscription.remove();
          setLocationSubscription(null);
        }
        showAlert("Ride Cancelled", "Going back to searching for new rides.");
      } else {
        showAlert("Error", "Could not cancel ride.");
      }
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
  };

  // --- PICK UP USER ---
  const handlePickupUser = async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem("driverToken");
      const response = await fetch(
        `${API_BASE_URL}/rides/${activeRide.id}/start`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.ok) {
        setRidePhase("STARTED"); // Switch to final phase
      } else {
        showAlert("Error", "Could not start ride.");
      }
    } catch (error) {
      console.error(error);
      showAlert("Network Error", "Could not reach the server.");
    }
    setIsLoading(false);
  };

  // --- COMPLETE RIDE ---
  const handleCompleteRide = async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem("driverToken");
      const response = await fetch(
        `${API_BASE_URL}/rides/${activeRide.id}/complete`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.ok) {
        setActiveRide(null);
        setRidePhase(null); // Clear phase
        if (locationSubscription) {
          locationSubscription.remove();
          setLocationSubscription(null);
        }
        showAlert("Ride Completed!", "Great job! Searching for new rides...");
      } else {
        showAlert("Error", "Could not complete ride.");
      }
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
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

      {/* HEADER WITH LOGOUT */}
      <SafeAreaView style={styles.headerContainer} edges={["top"]}>
        <View style={styles.headerRow}>
          <View style={styles.headerStatus}>
            <Text style={styles.headerText}>
              Status:{" "}
              <Text style={{ color: isOnline ? "#059669" : "#EF4444" }}>
                {isOnline ? "ONLINE" : "OFFLINE"}
              </Text>
            </Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* CANCELLATION MODAL */}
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

      {/* INCOMING RIDE RINGING OVERLAY */}
      {incomingRide && !activeRide && (
        <View style={styles.incomingContainer}>
          <Text style={styles.incomingTitle}>🚨 NEW RIDE REQUEST 🚨</Text>
          <Text style={styles.rideDetail}>
            Est. Fare:{" "}
            <Text style={{ fontWeight: "bold", color: "#059669" }}>
              ${incomingRide.fare_amount || "15.00"}
            </Text>
          </Text>
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionButton, styles.declineButton]}
              onPress={() => setIncomingRide(null)}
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

      {/* BOTTOM PANEL (DYNAMIC BASED ON STATE) */}
      <View style={styles.bottomPanel}>
        {activeRide ? (
          // --- UI FOR ACTIVE RIDE ---
          <View style={{ width: "100%" }}>
            <Text style={styles.statusMessage}>
              {ridePhase === "ACCEPTED"
                ? "Driving to pickup location..."
                : "Heading to destination..."}
            </Text>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionButton, styles.declineButton]}
                onPress={() => setShowCancelMenu(true)}
              >
                <Text style={styles.actionText}>CANCEL RIDE</Text>
              </TouchableOpacity>

              {ridePhase === "ACCEPTED" ? (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: "#F59E0B" }]}
                  onPress={handlePickupUser}
                >
                  <Text style={styles.actionText}>PICKED UP</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: "#2563EB" }]}
                  onPress={handleCompleteRide}
                >
                  <Text style={styles.actionText}>COMPLETE RIDE</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ) : (
          // --- UI FOR ONLINE/OFFLINE WAITING ---
          <View style={{ width: "100%", alignItems: "center" }}>
            <Text style={styles.statusMessage}>
              {isOnline
                ? "Searching for new rides..."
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
        )}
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
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  headerStatus: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  headerText: { fontSize: 16, fontWeight: "bold" },
  logoutBtn: {
    backgroundColor: "#1F2937",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    elevation: 5,
  },
  logoutText: { color: "#fff", fontWeight: "bold" },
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
  statusMessage: {
    fontSize: 16,
    color: "#666",
    marginBottom: 15,
    textAlign: "center",
  },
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
    borderWidth: 2,
    borderColor: "#059669",
  },
  incomingTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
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
    marginTop: 10,
    width: "100%",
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
  actionText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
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
});
