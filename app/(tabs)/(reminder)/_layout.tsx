import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import GlobalProvider from "@/utils/global-provider"; // Assuming this path is correct

function ReminderLayoutContent() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false, 
          contentStyle: { backgroundColor: "white" },
          animation: "slide_from_right",
          navigationBarHidden: true,
        }}
      >
        <Stack.Screen
          name="index" // This is your main Reminder tab screen
          options={{
            headerShown: false,
            // DO NOT put tabBarStyle: {display:'none'} here.
            // The tab bar will be visible for this screen as it's the root of the tab.
          }}
        />
        <Stack.Screen
          name="(calendar)"
          options={{
            headerShown: false,
            headerBackTitle: "",
            title: "",
            tabBarStyle: { display: 'none' }, // <-- HIDE TAB BAR FOR THIS STACKED SCREEN
          }}
        />
        <Stack.Screen
          name="(medications)/add"
          options={{
            headerShown: false,
            headerBackTitle: "",
            title: "",
            tabBarStyle: { display: 'none' }, // <-- HIDE TAB BAR FOR THIS STACKED SCREEN
          }}
        />
        <Stack.Screen
          name="(history)"
          options={{
            headerShown: false,
            headerBackTitle: "",
            title: "",
            tabBarStyle: { display: 'none' }, // <-- HIDE TAB BAR FOR THIS STACKED SCREEN
          }}
        />
        <Stack.Screen
          name="(refills)"
          options={{
            headerShown: false,
            headerBackTitle: "",
            title: "",
            tabBarStyle: { display: 'none' }, 
          }}
        />
      </Stack>
    </>
  );
}

// Keep the GlobalProvider wrapper
export default function ReminderLayoutWrapper() {
  return (
    <GlobalProvider>
      <ReminderLayoutContent />
    </GlobalProvider>
  );
}