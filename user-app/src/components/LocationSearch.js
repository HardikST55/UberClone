// File: src/components/LocationSearch.js | Version: v1.1 | Phase: 3
// Description: Search bar with a mock list of destination results.

import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  FlatList,
  Text,
  TouchableOpacity,
  Platform,
} from "react-native";

const MOCK_LOCATIONS = [
  { id: "1", name: "San Francisco Airport (SFO)", lat: 37.6213, lng: -122.379 },
  { id: "2", name: "Golden Gate Bridge", lat: 37.8199, lng: -122.4783 },
  { id: "3", name: "Union Square", lat: 37.7879, lng: -122.4074 },
  { id: "4", name: "Oracle Park", lat: 37.7786, lng: -122.3893 },
];

export default function LocationSearch({ onLocationSelect }) {
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);

  const handleSelect = (item) => {
    setQuery(item.name);
    setShowResults(false);
    onLocationSelect(item); // Pass the lat/lng back to the Home screen
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Where to?"
        value={query}
        onChangeText={(text) => {
          setQuery(text);
          setShowResults(text.length > 0);
        }}
      />

      {showResults && (
        <View style={styles.resultsContainer}>
          <FlatList
            data={MOCK_LOCATIONS}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.resultItem}
                onPress={() => handleSelect(item)}
              >
                <Text style={styles.resultText}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    width: "90%",
    alignSelf: "center",
    zIndex: 100,
  },
  input: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    fontSize: 18,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  resultsContainer: {
    backgroundColor: "#fff",
    marginTop: 5,
    borderRadius: 10,
    elevation: 5,
  },
  resultItem: { padding: 15, borderBottomWidth: 1, borderBottomColor: "#eee" },
  resultText: { fontSize: 16 },
});
