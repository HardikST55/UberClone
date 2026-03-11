// File: src/components/Map.js | Version: v1.3 | Phase: 4
// Description: Fully web-safe Modular Map with Dynamic Markers.

import React from "react";
import { StyleSheet, Dimensions, Platform, View, Text } from "react-native";

let MapView, Marker;
if (Platform.OS !== "web") {
  MapView = require("react-native-maps").default;
  Marker = require("react-native-maps").Marker;
}

const Map = ({ driverLocation, pickupLocation }) => {
  // --- WEB RENDERER ---
  if (Platform.OS === "web") {
    return (
      <View style={styles.webMapContainer}>
        <iframe
          title="web-map"
          width="100%"
          height="100%"
          frameBorder="0"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=-122.43,37.76,-122.41,37.78&layer=mapnik`}
          style={{ border: 0 }}
        />
        <View style={styles.webOverlay}>
          <Text style={styles.webText}>Web Mock Map</Text>
          {driverLocation && (
            <Text style={styles.webTextSub}>Driver is on the way!</Text>
          )}
        </View>
      </View>
    );
  }

  // --- NATIVE RENDERER ---
  return (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: pickupLocation ? pickupLocation.lat : 37.7749,
        longitude: pickupLocation ? pickupLocation.lng : -122.4194,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
    >
      {/* 1. Draw the Rider's Pickup Location Marker (Green) */}
      {pickupLocation && (
        <Marker
          coordinate={{
            latitude: pickupLocation.lat,
            longitude: pickupLocation.lng,
          }}
          title="Your Pickup Location"
          pinColor="green"
        />
      )}

      {/* 2. Draw the Driver's Car Marker (Blue) */}
      {driverLocation && (
        <Marker
          coordinate={{
            latitude: driverLocation.lat,
            longitude: driverLocation.lng,
          }}
          title="Driver"
          pinColor="blue"
        />
      )}
    </MapView>
  );
};

const styles = StyleSheet.create({
  map: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
  webMapContainer: {
    flex: 1,
    width: "100%",
    height: "100%",
    minHeight: 400,
    backgroundColor: "#ddd",
    position: "relative",
  },
  webOverlay: {
    position: "absolute",
    top: 20,
    left: 20,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 10,
    borderRadius: 8,
  },
  webText: { color: "#fff", fontWeight: "bold" },
  webTextSub: { color: "#4ade80", fontSize: 12, marginTop: 4 },
});

export default Map;
