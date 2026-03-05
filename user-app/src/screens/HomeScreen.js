// File: src/screens/HomeScreen.js | Version: v1.2 | Phase: 3
// Description: Main map screen for the Rider to request rides.

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Map from '../components/Map';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <LocationSearch /> {/* Floating Search Bar */}
      <Map />
      {/* Future: We will add the Search Bar and "Request Ride" button here */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});