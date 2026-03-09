// File: src/components/Map.js | Version: v1.0 | Phase: 4
// Description: Web-safe map wrapper for the Driver Dashboard.

import React from "react";
import { View, StyleSheet, Platform, Text } from "react-native";

// Conditionally import MapView so web browsers don't crash
let MapView;
if (Platform.OS !== "web") {
  MapView = require("react-native-maps").default;
}

export default function Map() {
  if (Platform.OS === "web") {
    return (
      <View style={styles.webContainer}>
        {/* OpenStreetMap iframe fallback for web testing */}
        <iframe
          width="100%"
          height="100%"
          style={{ border: 0 }}
          src="https://www.openstreetmap.org/export/embed.html?bbox=-122.43%2C37.76%2C-122.41%2C37.78&amp;layer=mapnik"
        />
        <View style={styles.webOverlay}>
          <Text style={styles.webText}>Driver GPS Active (Web Mock)</Text>
        </View>
      </View>
    );
  }

  // Native iOS/Android Map
  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: 37.7749,
        longitude: -122.4194,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
      showsUserLocation={true}
    />
  );
}

const styles = StyleSheet.create({
  map: { ...StyleSheet.absoluteFillObject },
  webContainer: { flex: 1, backgroundColor: "#eee", position: "relative" },
  webOverlay: {
    position: "absolute",
    top: 20,
    left: 20,
    backgroundColor: "rgba(5, 150, 105, 0.9)",
    padding: 10,
    borderRadius: 8,
  },
  webText: { color: "#fff", fontWeight: "bold" },
});
