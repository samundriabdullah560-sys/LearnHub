import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useConvexAuth, useQuery } from "convex/react";
import { useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { api } from "../../convex/_generated/api";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";

// Google login ke baad learnhub://oauth?convexAuthCode=... yahan aata hai.
export default function OAuthReturn() {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  const params = useLocalSearchParams<{ convexAuthCode?: string; convexAuthError?: string }>();
  const { signIn } = useSignInWithGoogle(api.auth);
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.users.me);
  const handled = useRef(false);
  const [error, setError] = useState<string | null>(null);

  // Login ke baad: password set karna ho to /set-password, warna home. Protected guard ki wajah se
  // seedha "/" navigate block ho jata tha, isliye user ka needsPassword dekh kar sahi route chuna hai.
  useEffect(() => {
    if (!isAuthenticated || me === undefined || me === null) return;
    router.replace(me.needsPassword ? "/set-password" : "/");
  }, [isAuthenticated, me]);

  // Code ke bina ye screen khuli ho (dev reload ya normal launch) to login par jayein.
  useEffect(() => {
    if (params.convexAuthCode || params.convexAuthError) return;
    if (isLoading || isAuthenticated) return;
    router.replace("/login");
  }, [isLoading, isAuthenticated, params.convexAuthCode, params.convexAuthError]);

  useEffect(() => {
    if (handled.current) return;
    const code = params.convexAuthCode;
    if (!code && !params.convexAuthError) return;
    handled.current = true;

    if (!code || params.convexAuthError) {
      setError(`Google error: ${params.convexAuthError ?? "code nahi aaya"}`);
      return;
    }
    signIn({ code })
      .then((result) => {
        // Complete hone par upar wala effect (users.me) sahi route chun lega.
        if (result.status !== "complete") setError("Google login complete nahi hua. Dobara koshish karein.");
      })
      .catch((e: unknown) => {
        // Pehle ye error khamosh tha aur screen hamesha loading par rehti thi.
        setError(e instanceof Error ? e.message : String(e));
      });
  }, [params.convexAuthCode, params.convexAuthError, signIn]);

  if (error) {
    return (
      <View style={styles.screen}>
        <Text style={styles.title}>Google login nahi hua</Text>
        <Text style={styles.message}>{error}</Text>
        <Pressable style={styles.btn} onPress={() => router.replace("/login")}>
          <Text style={styles.btnText}>Login par wapas jayein</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      gap: 14,
      backgroundColor: colors.white,
    },
    title: { fontSize: 20, fontWeight: "800", color: colors.text },
    message: { fontSize: 14, color: colors.danger, textAlign: "center" },
    btn: { marginTop: 10, backgroundColor: colors.primary, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12 },
    btnText: { color: colors.onPrimary, fontWeight: "700" },
  }),
);
