import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient, useConvexAuth, useQuery } from "convex/react";
import * as SecureStore from "expo-secure-store";
import { api } from "../../convex/_generated/api";
import { colors } from "@/lib/theme";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!);

// Session token phone ki secure storage mein save hota hai, taake app dobara kholne par login rahe.
const tokenStorage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export default function RootLayout() {
  return (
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
  );
}

function RootStack() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const me = useQuery(api.users.me);
  // Google se pehli dafa login par password set karna lazmi hai.
  const needsPassword = isAuthenticated && me?.needsPassword === true;

  if (isLoading || (isAuthenticated && me === undefined)) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.white }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="oauth" />
      <Stack.Protected guard={isAuthenticated && !needsPassword}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="course/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={needsPassword}>
        <Stack.Screen name="set-password" />
      </Stack.Protected>
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="login" />
        <Stack.Screen name="forgot" />
      </Stack.Protected>
    </Stack>
  );
}
