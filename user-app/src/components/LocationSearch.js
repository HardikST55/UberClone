// File: src/components/LocationSearch.js | Version: v1.1 | Phase: 6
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
  { id: "1", name: "SG Highway", lat: 23.0762, lng: 72.5255 },
  { id: "2", name: "Vastrapur Lake", lat: 23.0398, lng: 72.5273 },
  { id: "3", name: "Manek Chowk", lat: 23.0232, lng: 72.5855 },
  { id: "4", name: "Gujarat Science City", lat: 23.0792, lng: 72.4982 },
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
