import React, { createContext, useContext, useState, ReactNode } from "react";
import { Animated, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";



type TabBarContextType = {
  scrollY: Animated.Value;
  visible: boolean;
  show: () => void;
  hide: () => void;
};

const TabBarContext = createContext<TabBarContextType | undefined>(undefined);

export const TabBarProvider = ({ children }: { children: ReactNode }) => {
  const [visible, setVisible] = useState(true);
  const [scrollY] = useState(() => new Animated.Value(0));
  const show = () => setVisible(true);
  const hide = () => setVisible(false);

  const translateY = scrollY.interpolate({
    inputRange: [-50, 0, 50],
    outputRange: [0, 0, Platform.OS === "ios" ? 85 : 65],
    extrapolate: "clamp",
  });

  return (
    <TabBarContext.Provider value={{ scrollY, visible, show, hide }}>
      <Tabs
        screenOptions={{
          tabBarStyle: {
            backgroundColor: "#ffffff",
            borderTopWidth: 1,
            borderTopColor: "#e5e7eb22",
            height: Platform.OS === "ios" ? 85 : 65,
            paddingBottom: Platform.OS === "ios" ? 25 : 5,
            paddingTop: 5,
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            elevation: 4,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: -2,
            },
            shadowOpacity: 0.1,
            shadowRadius: 3,
            transform: [{ translateY }],
          },
          tabBarActiveTintColor: "#00bfa6",
          tabBarInactiveTintColor: "#9CA3AF",
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "500",
            paddingBottom: Platform.OS === "ios" ? 0 : 4,
          },
        }}
      >
        <Tabs.Screen
          name="(home)"
          options={{
            headerShown: false,
            title: "",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(reminder)"
          options={{
            headerShown: false,
            title: "",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="notifications" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(location)/index"
          options={{
            headerShown: false,
            title: "",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="location" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(appointment)"
          options={{
            headerShown: false,
            title: "",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="calendar" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="(profile)"
          options={{
            headerShown: false,
            title: "",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </TabBarContext.Provider>
  );
};

export const useTabBar = () => {
  const context = useContext(TabBarContext);
  if (!context) throw new Error("useTabBar must be used within TabBarProvider");
  return context;
};