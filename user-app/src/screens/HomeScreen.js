// File: src/screens/HomeScreen.js | Version: v1.5 | Phase: 3
// Description: Fixed layout to prevent white-screen collapse on Web.

import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  Dimensions,
  Platform,
} from "react-native";
import Map from "../components/Map";
import LocationSearch from "../components/LocationSearch";

export default function HomeScreen() {
  const [destination, setDestination] = useState(null);

  const handleRequestRide = () => {
    if (!destination) return;
    Alert.alert("Ride Requested", `Finding a driver to ${destination.name}...`);
  };

  return (
    <View style={styles.container}>
      {/* 1. The Search Bar (Layered on top) */}
      <LocationSearch onLocationSelect={(loc) => setDestination(loc)} />

      {/* 2. The Map (Background Layer) */}
      <View style={styles.mapWrapper}>
        <Map />
      </View>

      {/* 3. The Bottom Panel (Layered on top) */}
      {destination && (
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    // Ensures the container takes up the full browser height
    height: Platform.OS === "web" ? "100vh" : Dimensions.get("window").height,
  },
  mapWrapper: {
    ...StyleSheet.absoluteFillObject, // Makes the map fill the entire background
    zIndex: 1,
  },
  bottomPanel: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 20, // High z-index to stay above the map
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
});
