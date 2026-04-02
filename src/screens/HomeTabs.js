import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

// 1. IMPORTAR O COMPONENTE SALVOS
import Home from "./Home";
import Buscar from "./Buscar";
import Salvos from "./Salvos"; // Certifique-se de que o nome do arquivo é Salvos.js
import Perfil from "./Perfil";

const Tab = createBottomTabNavigator();

const Empty = () => <View style={{ flex: 1, backgroundColor: "#000" }} />;

export default function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#FFF",
        tabBarInactiveTintColor: "#666", // Deixa os ícones não selecionados cinzas
        tabBarStyle: {
          backgroundColor: "#000",
          borderTopWidth: 0,
          height: 70, // Aumentei um pouco para ficar mais confortável
          paddingBottom: 10,
        },
      }}
    >
      <Tab.Screen
        name="Início"
        component={Home}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={24} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Buscar"
        component={Buscar}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "search" : "search-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Salvos"
        component={Salvos} // 2. TROCAR 'Empty' POR 'Salvos' AQUI
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "bookmark" : "bookmark-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />

      <Tab.Screen
        name="Perfil"
        component={Perfil}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons 
              name={focused ? "person" : "person-outline"} 
              size={24} 
              color={color} 
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}