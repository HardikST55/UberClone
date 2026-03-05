// File: src/components/Map.js | Version: v1.2 | Phase: 3
// Description: Fully web-safe Modular Map.

import React from 'react';
import { StyleSheet, Dimensions, Platform, View, Text } from 'react-native';

const Map = ({ region, children }) => {
  // --- WEB RENDERER ---
  if (Platform.OS === 'web') {
    return (
      <View style={styles.webMapContainer}>
        <iframe
          title="web-map"
          width="100%"
          height="100%"
          frameBorder="0"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=-122.5,37.7,-122.3,37.8&layer=mapnik`}
          style={{ border: 0 }}
        />
        {children}
      </View>
    );
  }

  // --- NATIVE RENDERER ---
  // We use require here so the web bundler doesn't crash on the import
  const MapView = require('react-native-maps').default;
  const { PROVIDER_DEFAULT } = require('react-native-maps');

  return (
    <MapView
      provider={PROVIDER_DEFAULT}
      style={styles.map}
      initialRegion={region || {
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }}
    >
      {children}
    </MapView>
  );
};

const styles = StyleSheet.create({
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  webMapContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    minHeight: 400, // Ensures it has height on web
    backgroundColor: '#ddd',
  },
});

export default Map;