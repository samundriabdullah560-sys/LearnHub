import { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { api } from "../../convex/_generated/api";
import { colors } from "@/lib/theme";

// Google login ke baad learnhub://oauth?convexAuthCode=... yahan aata hai.
export default function OAuthReturn() {
  const params = useLocalSearchParams<{ convexAuthCode?: string; convexAuthError?: string }>();
  const { signIn } = useSignInWithGoogle(api.auth);
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const code = params.convexAuthCode;
    if (!code || params.convexAuthError) {
      router.replace("/login");
      return;
    }
    signIn({ code }).then((result) => {
      if (result.status === "complete") router.replace("/");
      else router.replace("/login");
    });
  }, [params.convexAuthCode, params.convexAuthError, signIn]);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.white }}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}
