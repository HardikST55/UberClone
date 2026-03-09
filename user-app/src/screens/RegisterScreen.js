// File: src/screens/RegisterScreen.js | Version: v1.5 | Phase: 3
// Description: UI Form with strict frontend Regex validation and separated country code.

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/api";

export default function RegisterScreen({ navigation }) {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  // Split phone state
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");

  const showAlert = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleRegister = async () => {
    // 1. Basic Empty Field Check
    if (
      !firstName ||
      !lastName ||
      !email ||
      !countryCode ||
      !phone ||
      !password
    ) {
      showAlert("Missing Fields", "Please fill in all the required fields.");
      return;
    }

    // 2. Strict Email Validation (must have @ and .xyz)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showAlert(
        "Invalid Email",
        "Please enter a valid email address (e.g., name@email.com).",
      );
      return;
    }

    // 3. Strict Phone Validation (Exactly 10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      showAlert("Invalid Phone", "Mobile number must be exactly 10 digits.");
      return;
    }

    // 4. Strict Password Validation (1 Uppercase, 1 Lowercase, 1 Number, 1 Special, Min 8 chars)
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!passwordRegex.test(password)) {
      showAlert(
        "Weak Password",
        "Password must be at least 8 characters long and include: one uppercase letter, one lowercase letter, one number, and one special symbol.",
      );
      return;
    }

    try {
      // Combine country code and phone for the database
      const fullPhoneNumber = `${countryCode}${phone}`;

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          middle_name: middleName.trim() === "" ? null : middleName,
          last_name: lastName,
          email: email.toLowerCase(),
          phone: fullPhoneNumber, // Send the combined number
          password: password,
          role: "RIDER",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem("userToken", data.token);
        showAlert("Success", "Rider account created successfully!");
        navigation.navigate("Home");
      } else {
        showAlert(
          "Registration Failed",
          data.message || "Something went wrong",
        );
      }
    } catch (error) {
      console.error("Error registering:", error);
      showAlert("Error", "Could not connect to the server.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      <TextInput
        style={styles.input}
        placeholder="First Name *"
        value={firstName}
        onChangeText={setFirstName}
      />
      <TextInput
        style={styles.input}
        placeholder="Middle Name (Optional)"
        value={middleName}
        onChangeText={setMiddleName}
      />
      <TextInput
        style={styles.input}
        placeholder="Last Name *"
        value={lastName}
        onChangeText={setLastName}
      />
      <TextInput
        style={styles.input}
        placeholder="Email *"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {/* Phone Number Row */}
      <View style={styles.phoneRow}>
        <TextInput
          style={[styles.input, styles.countryCodeInput]}
          value={countryCode}
          onChangeText={setCountryCode}
          placeholder="+XX"
          keyboardType="phone-pad"
        />
        <TextInput
          style={[styles.input, styles.phoneInput]}
          placeholder="10-Digit Mobile Number *"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={10} // Physically prevents typing more than 10 digits
        />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Secure Password *"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.mainButton} onPress={handleRegister}>
        <Text style={styles.mainButtonText}>Sign Up</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.linkText}>Already have an account? Login</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },

  // Phone Row Styles
  phoneRow: { flexDirection: "row", justifyContent: "space-between" },
  countryCodeInput: { width: "25%", textAlign: "center", marginRight: 10 },
  phoneInput: { flex: 1 },

  mainButton: {
    backgroundColor: "#000",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  mainButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  linkText: { color: "#0066cc", textAlign: "center", marginTop: 20 },
});
