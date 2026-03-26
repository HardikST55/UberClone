// File: src/screens/RideHistoryScreen.js | Version: v1.0 | Phase: 6
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/api";

export default function RideHistoryScreen() {
  const [rides, setRides] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = await AsyncStorage.getItem("driverToken");
        const res = await fetch(`${API_BASE_URL}/rides/driver/history`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setRides(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const renderRide = ({ item }) => {
    const date = new Date(item.requested_at).toLocaleDateString();
    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.date}>{date}</Text>
          <Text
            style={[
              styles.status,
              item.status === "COMPLETED"
                ? styles.statusSuccess
                : styles.statusNeutral,
            ]}
          >
            {item.status}
          </Text>
        </View>
        <Text style={styles.rider}>
          Rider:{" "}
          {item.rider
            ? `${item.rider.first_name} ${item.rider.last_name}`
            : "Unknown"}
        </Text>
        <Text style={styles.fare}>
          Earnings: <Text style={styles.fareAmount}>${item.fare_amount}</Text>
        </Text>
      </View>
    );
  };

  if (isLoading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );

  return (
    <SafeAreaView style={styles.container}>
      {rides.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.noData}>No trips completed yet.</Text>
        </View>
      ) : (
        <FlatList
          data={rides}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20 }}
          renderItem={renderRide}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  noData: { fontSize: 18, color: "#6B7280" },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  date: { fontSize: 16, fontWeight: "bold", color: "#111827" },
  status: {
    fontSize: 12,
    fontWeight: "bold",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: "hidden",
  },
  statusSuccess: { backgroundColor: "#D1FAE5", color: "#065F46" },
  statusNeutral: { backgroundColor: "#E5E7EB", color: "#374151" },
  rider: { fontSize: 14, color: "#4B5563", marginBottom: 5 },
  fare: { fontSize: 14, color: "#4B5563", marginTop: 5 },
  fareAmount: { fontSize: 18, fontWeight: "bold", color: "#059669" }, // Driver green theme
});
