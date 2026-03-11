// File: src/components/Map.js | Version: v1.1 | Phase: 4
// Description: Web-safe map wrapper that supports dynamic markers.

import React from "react";
import { View, StyleSheet, Platform, Text } from "react-native";

let MapView, Marker;
if (Platform.OS !== "web") {
  MapView = require("react-native-maps").default;
  Marker = require("react-native-maps").Marker;
}

export default function Map({ driverLocation, pickupLocation }) {
  // Web Fallback (iframes cannot easily render native markers)
  if (Platform.OS === "web") {
    return (
      <View style={styles.webContainer}>
        <iframe
          width="100%"
          height="100%"
          style={{ border: 0 }}
          src="https://www.openstreetmap.org/export/embed.html?bbox=-122.43%2C37.76%2C-122.41%2C37.78&amp;layer=mapnik"
        />
        <View style={styles.webOverlay}>
          <Text style={styles.webText}>Web Mock Map</Text>
          {driverLocation && (
            <Text style={styles.webTextSub}>Driver GPS Active</Text>
          )}
        </View>
      </View>
    );
  }

  // Native iOS/Android Map with Live Markers!
  return (
    <MapView
      style={styles.map}
      // If we have the driver's location, center the map there. Otherwise, default to SF.
      region={
        driverLocation
          ? {
              latitude: driverLocation.lat,
              longitude: driverLocation.lng,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }
          : {
              latitude: 37.7749,
              longitude: -122.4194,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }
      }
    >
      {/* 1. Draw the Driver's Car Marker (Blue) */}
      {driverLocation && (
        <Marker
          coordinate={{
            latitude: driverLocation.lat,
            longitude: driverLocation.lng,
          }}
          title="You"
          pinColor="blue"
        />
      )}

      {/* 2. Draw the Rider's Pickup Location Marker (Green) */}
      {pickupLocation && (
        <Marker
          coordinate={{
            latitude: pickupLocation.lat,
            longitude: pickupLocation.lng,
          }}
          title="Pickup Location"
          pinColor="green"
        />
      )}
    </MapView>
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
  webTextSub: { color: "#fff", fontSize: 12, marginTop: 4 },
});
