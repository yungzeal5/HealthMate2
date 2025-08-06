import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import GlobalProvider from "@/utils/global-provider";

function AppointmentLayoutContent() {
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
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen
          name="(appointment1)/index"
          options={{ headerShown: false, headerBackTitle: "", title: "" }}
        />
        <Stack.Screen
          name="(notifications)/index"
          options={{ headerShown: false, headerBackTitle: "", title: "" }}
        />
        <Stack.Screen
          name="(doctor)/index"
          options={{ headerShown: false, headerBackTitle: "", title: "" }}
        />
        <Stack.Screen
          name="(schedulehistory)/index"
          options={{ headerShown: false, headerBackTitle: "", title: "" }}
        />
      </Stack>
    </>
  );
}

export default function AppointmentLayoutWrapper() {
  return (
    <GlobalProvider>
      <AppointmentLayoutContent />
    </GlobalProvider>
  );
}
