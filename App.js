import React from "react";
import { StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import Login from "./src/screens/Login";
import HomeTabs from "./src/screens/HomeTabs";

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>

      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >

        <Stack.Screen
          name="Login"
          component={Login}
        />

        <Stack.Screen
          name="HomeTabs"
          component={HomeTabs}
        />

      </Stack.Navigator>

    </NavigationContainer>
  );
}