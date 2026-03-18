// File: src/screens/SettingsScreen.js | Version: v1.1 | Phase: 6
// Description: User settings dashboard with web-safe logout and navigation to profile/history.

import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Platform, // <-- Added Platform
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { socket } from "../utils/socket"; // <-- Added Socket import

export default function SettingsScreen({ navigation }) {
  // --- NEW: WEB-SAFE LOGOUT & SOCKET CLEANUP ---
  const handleLogout = async () => {
    const performLogout = async () => {
      socket.disconnect(); // Disconnect cleanly!
      await AsyncStorage.removeItem("userToken");
      navigation.replace("Login");
    };

    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to log out?")) {
        performLogout();
      }
    } else {
      Alert.alert("Logout", "Are you sure you want to log out?", [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: performLogout },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Settings</Text>

        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.navigate("Profile")}
        >
          <Text style={styles.btnText}>👤 Edit Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.navigate("RideHistory")}
        >
          <Text style={styles.btnText}>🕒 Ride History</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.logoutBtn]}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>🚪 Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  content: { padding: 20 },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#111827",
  },
  btn: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  btnText: { fontSize: 18, fontWeight: "600", color: "#374151" },
  logoutBtn: { backgroundColor: "#FEE2E2", marginTop: 20 },
  logoutText: { fontSize: 18, fontWeight: "600", color: "#DC2626" },
});
