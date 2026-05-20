import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* 1. Loads your Home Dashboard */}
      <Stack.Screen name="(tabs)" />

      {/* 2. Loads your AI Chatbot */}
      <Stack.Screen
        name="chat"
        options={{ headerShown: true, headerTitle: "Qampus AI" }}
      />
    </Stack>
  );
}
