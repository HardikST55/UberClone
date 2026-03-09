// File: App.js | Version: v1.0 | Phase: 4
// Description: Main entry point and Navigation router for the Driver App.

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Import Screens
import LoginScreen from "./src/screens/LoginScreen";

// --- TEMPORARY DUMMY SCREENS ---
// We will move these to their own files in the next steps!
const RegisterScreen = () => (
  <View style={styles.dummyContainer}>
    <Text>Driver Registration Coming Soon</Text>
  </View>
);
const HomeScreen = () => (
  <View style={styles.dummyContainer}>
    <Text>Driver Dashboard Coming Soon</Text>
  </View>
);
// -------------------------------

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ title: "Partner Sign Up" }}
        />
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }} // We'll build a custom header for the map later
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  dummyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
