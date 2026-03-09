// File: src/screens/RegisterScreen.js | Version: v1.1 | Phase: 4
// Description: Driver registration with optional middle name, strict validation, and forced DRIVER role.

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  ScrollView,
} from "react-native";
import { API_BASE_URL } from "../config/api";

export default function RegisterScreen({ navigation }) {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState(""); // <-- Added optional middle name
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  // Web-safe alert helper
  const showAlert = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleRegister = async () => {
    // 1. Basic empty check (Middle Name intentionally excluded from this check)
    if (!firstName || !lastName || !email || !phone || !password) {
      showAlert("Missing Fields", "Please fill out all required fields.");
      return;
    }

    // 2. Strict Regex Validations
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      showAlert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone.trim())) {
      showAlert("Invalid Phone", "Phone number must be exactly 10 digits.");
      return;
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      showAlert(
        "Weak Password",
        "Password must be at least 8 characters long, include an uppercase letter, a lowercase letter, a number, and a special character.",
      );
      return;
    }

    try {
      const fullPhoneNumber = `${countryCode}${phone.trim()}`;

      // 3. Send to API with strictly forced DRIVER role and middle name included
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName.trim(),
          middle_name: middleName.trim(), // <-- Included in payload
          last_name: lastName.trim(),
          email: email.toLowerCase().trim(),
          phone: fullPhoneNumber,
          password: password,
          role: "DRIVER", // <-- CRITICAL: Forces the RBAC role in the database
        }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert(
          "Application Received!",
          "Your driver account has been created successfully. Please log in.",
        );
        navigation.navigate("Login");
      } else {
        showAlert(
          "Registration Failed",
          data.message || "Could not create account.",
        );
      }
    } catch (error) {
      console.error("Registration Error:", error);
      showAlert("Network Error", "Could not connect to the backend server.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Drive with Us</Text>
      <Text style={styles.subtitle}>Create your partner account</Text>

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
        placeholder="Email Address *"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <View style={styles.phoneContainer}>
        <TextInput
          style={styles.countryCodeInput}
          value={countryCode}
          onChangeText={setCountryCode}
          keyboardType="phone-pad"
        />
        <TextInput
          style={styles.phoneInput}
          placeholder="10-Digit Phone Number *"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={10}
        />
      </View>

      <TextInput
        style={styles.input}
        placeholder="Secure Password *"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Submit Application</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.linkText}>Already have an account? Log in</Text>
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
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  phoneContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  countryCodeInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    width: "22%",
    textAlign: "center",
  },
  phoneInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    width: "74%",
  },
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
