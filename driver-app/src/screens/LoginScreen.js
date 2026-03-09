// File: src/screens/LoginScreen.js | Version: v1.0 | Phase: 4
// Description: Driver authentication screen with strict role-based access control.

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/api"; // Ensure you created this in driver-app/src/config/api.js!

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Web-safe alert helper
  const showAlert = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert("Missing Fields", "Please enter both email and password.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
      });

      const data = await response.json();

      if (response.ok) {
        // STRICT ROLE CHECK: Only let DRIVERS into this app!
        if (data.user.role.toUpperCase() !== "DRIVER") {
          showAlert(
            "Access Denied",
            "This account is registered as a Rider. Please use the UberClone User app.",
          );
          return;
        }

        // Save tokens and IDs specifically for the Driver App
        await AsyncStorage.setItem("driverToken", data.token);
        await AsyncStorage.setItem("driverId", data.user.id.toString());

        // Navigate to the Driver's Home Screen
        navigation.navigate("Home");
      } else {
        showAlert("Login Failed", data.message || "Invalid credentials");
      }
    } catch (error) {
      console.error("Error logging in:", error);
      showAlert("Network Error", "Could not connect to the backend server.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>UberClone Driver</Text>
      <Text style={styles.subtitle}>Partner Dashboard</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Register")}>
        <Text style={styles.linkText}>Apply to drive? Sign up</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 40,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  // Let's give the Driver app a distinct Green theme to tell it apart from the User app
  button: {
    backgroundColor: "#059669",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  linkText: { color: "#059669", textAlign: "center", marginTop: 20 },
});
