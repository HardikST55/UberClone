// File: src/screens/HomeScreen.js | Version: v1.0 | Phase: 4
// Description: Driver Dashboard with Map and Online/Offline toggle.

import React, { useState } from "react";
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

export default function HomeScreen() {
  const [isOnline, setIsOnline] = useState(false);

  const toggleOnlineStatus = () => {
    // In the next step, we will connect this to the backend to update the database
    setIsOnline(!isOnline);
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapWrapper}>
        <Map />
      </View>

      {/* Top Header / Status Bar */}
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

      {/* Bottom Control Panel */}
      <View style={styles.bottomPanel}>
        <Text style={styles.statusMessage}>
          {isOnline
            ? "Waiting for ride requests..."
            : "You are currently offline."}
        </Text>

        <TouchableOpacity
          style={[
            styles.toggleButton,
            isOnline ? styles.offlineButton : styles.onlineButton,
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
  onlineButton: { backgroundColor: "#059669" }, // Green
  offlineButton: { backgroundColor: "#EF4444" }, // Red
  toggleButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 1,
  },
});
