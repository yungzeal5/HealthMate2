import { Stack } from "expo-router";

export default function HealthRecordsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="health-records" />
    </Stack>
  );
}
