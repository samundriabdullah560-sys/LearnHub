import { ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient, useConvexAuth, useQuery } from "convex/react";
import * as SecureStore from "expo-secure-store";
import { api } from "../../convex/_generated/api";
import { PrefsProvider, usePrefs } from "@/lib/prefs";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!);

// Session token phone ki secure storage mein save hota hai, taake app dobara kholne par login rahe.
const tokenStorage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export default function RootLayout() {
  return (
    <PrefsProvider>
      <ConvexAuthProvider
        client={convex}
        storage={tokenStorage}
        api={{
          refreshSession: api.auth.refreshSession,
          signOut: api.auth.signOut,
          isAuthenticated: api.auth.isAuthenticated,
        }}
      >
        <RootStack />
      </ConvexAuthProvider>
    </PrefsProvider>
  );
}

function RootStack() {
  const { colors, dark } = usePrefs();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me);
  // Google se pehli dafa login par password set karna lazmi hai.
  const needsPassword = isAuthenticated && me?.needsPassword === true;

  // Spinner Stack ke upar overlay hota hai, Stack ko unmount nahi karta, taake Google wali oauth screen na toote.
  const booting = isLoading || (isAuthenticated && me === undefined);

  return (
    // Keyboard khulne par poori app ka area keyboard ke upar shrink hota hai, taake input chhupne na paye.
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="oauth" />
        <Stack.Protected guard={isAuthenticated && !needsPassword}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="course/[id]" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="privacy" />
          <Stack.Screen name="help" />
          <Stack.Screen name="about" />
        </Stack.Protected>
        <Stack.Protected guard={needsPassword}>
          <Stack.Screen name="set-password" />
        </Stack.Protected>
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="login" />
          <Stack.Screen name="forgot" />
        </Stack.Protected>
      </Stack>
      {booting ? (
        <View
          pointerEvents="auto"
          style={{ ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}
        >
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
