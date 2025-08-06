import { Stack } from "expo-router";

export default function profileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="notes" />
      <Stack.Screen name="(healthrecords)" />
      <Stack.Screen name="health-details" />
      <Stack.Screen name="payment" />
      <Stack.Screen name="faqs" />
      <Stack.Screen name="appLanguage" />
      <Stack.Screen name="paymentConfirmation" />
      <Stack.Screen name="transactionHistory" />
      
      
    </Stack>
  );
}