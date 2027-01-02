import { useState } from "react";
import {
  ActivityIndicator,

  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import { useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { api } from "../../convex/_generated/api";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";

const logo = require("../../assets/images/login-logo.png");

// Convex site par bridge route jo login ke baad app ko wapas bhejta hai (convex/http.ts).
const GOOGLE_REDIRECT = `${process.env.EXPO_PUBLIC_CONVEX_SITE_URL}/mobile-return`;

export default function Login() {
  const { colors, t } = usePrefs();
  const styles = makeStyles(colors);
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = useSignInWithUsernamePassword(api.auth);
  const signUp = useSignUpWithUsernamePassword(api.auth);
  const google = useSignInWithGoogle(api.auth);
  const pending = signIn.pending || signUp.pending || google.pending;

  async function signInWithGoogle() {
    setError(null);
    const started = await google.signIn({ redirectTo: GOOGLE_REDIRECT });
    if (started.status !== "redirect") {
      setError(t("Google sign-in could not start."));
      return;
    }
    // Browser khulta hai, login ke baad app wapas learnhub://oauth par aati hai (src/app/oauth.tsx).
    await WebBrowser.openBrowserAsync(started.redirect.toString());
  }

  async function submit() {
    setError(null);
    const username = email.trim();
    if (!username || !password) {
      setError(t("Please enter your email and password."));
      return;
    }
    if (mode === "signIn") {
      const result = await signIn.signIn({ username, password });
      if (result.status !== "complete") setError(t("Email or password is incorrect."));
      return;
    }
    const result = await signUp.signUp({ username, password });
    if (result.status === "complete") return;
    const e = result.userError.error;
    if (e === "USERNAME_TAKEN") setError(t("This email is already registered."));
    else if (e === "USERNAME_HAS_INVALID_CHARACTERS") setError("Email mein ajeeb characters hain.");
    else if (e === "PASSWORD_TOO_SHORT") setError("Password kam az kam 8 characters ka ho.");
    else if (e === "PASSWORD_TOO_COMMON") setError("Ye password bohat aam hai, koi aur chunein.");
    else setError(t("Something went wrong. Please try again."));
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoRow}>
          <View style={styles.logoCard}>
            <Image source={logo} style={styles.logo} contentFit="contain" />
          </View>
        </View>

        <Text style={styles.heading}>{mode === "signIn" ? t("Welcome Back") : t("Create Account")}</Text>
        <Text style={styles.sub}>
          {mode === "signIn" ? t("Login to continue your learning journey.") : t("Create your account.")}
        </Text>

        <Text style={styles.label}>{t("Email Address")}</Text>
        <Field icon="mail-outline">
          <TextInput
            style={styles.input}
            placeholder={t("Enter your email")}
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </Field>

        <Text style={styles.label}>{t("Password")}</Text>
        <Field icon="lock-closed-outline">
          <TextInput
            style={styles.input}
            placeholder={t("Enter your password")}
            placeholderTextColor={colors.muted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
          />
          <Pressable onPress={() => setShowPassword((s) => !s)} hitSlop={8}>
            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
          </Pressable>
        </Field>

        <View style={styles.row}>
          <Pressable onPress={() => setRemember((r) => !r)} style={styles.checkRow}>
            <Ionicons
              name={remember ? "checkbox" : "square-outline"}
              size={20}
              color={remember ? colors.primary : colors.muted}
            />
            <Text style={styles.muted}>{t("Remember me")}</Text>
          </Pressable>
          <Pressable onPress={() => router.push("/forgot")}>
            <Text style={styles.link}>{t("Forgot Password?")}</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={[styles.primaryBtn, pending && { opacity: 0.7 }]} onPress={submit} disabled={pending}>
          {pending ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <>
              <Text style={styles.primaryText}>{mode === "signIn" ? t("Login") : t("Sign Up")}</Text>
              <Ionicons name="arrow-forward" size={20} color={colors.onPrimary} />
            </>
          )}
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.muted}>{t("or continue with")}</Text>
          <View style={styles.divider} />
        </View>

        <View style={styles.socialRow}>
          <Pressable style={styles.social} onPress={signInWithGoogle} disabled={pending}>
            <Ionicons name="logo-google" size={18} color="#DB4437" />
            <Text style={styles.socialText}>{t("Google")}</Text>
          </Pressable>
        </View>

        <Pressable style={styles.switchRow} onPress={() => setMode(mode === "signIn" ? "signUp" : "signIn")}>
          <Text style={styles.muted}>
            {mode === "signIn" ? t("Don't have an account? ") : t("Already have an account? ")}
          </Text>
          <Text style={styles.link}>{mode === "signIn" ? t("Sign Up") : t("Login")}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ icon, children }: { icon: keyof typeof Ionicons.glyphMap; children: React.ReactNode }) {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  return (
    <View style={styles.field}>
      <View style={styles.fieldIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      {children}
    </View>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    container: { padding: 24, paddingTop: 70, backgroundColor: colors.white, flexGrow: 1 },
    logoRow: { alignItems: "center", marginBottom: 16 },
    // Logo ka background white hai, is liye dark mode mein bhi wo ek card jaisa dikhe.
    logoCard: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 8 },
    logo: { width: 200, height: 183 },
    heading: { fontSize: 32, fontWeight: "800", color: colors.text },
    sub: { fontSize: 15, color: colors.muted, marginTop: 6, marginBottom: 20 },
    label: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 6, marginTop: 12 },
    field: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingHorizontal: 12,
      height: 52,
      gap: 10,
      backgroundColor: colors.white,
    },
    fieldIcon: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    input: { flex: 1, fontSize: 15, color: colors.text },
    row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 14 },
    checkRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    muted: { color: colors.muted, fontSize: 14 },
    link: { color: colors.primary, fontWeight: "700", fontSize: 14 },
    error: { color: colors.danger, marginTop: 12 },
    primaryBtn: {
      marginTop: 18,
      backgroundColor: colors.primary,
      borderRadius: 16,
      height: 56,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
    },
    primaryText: { color: colors.onPrimary, fontSize: 18, fontWeight: "700" },
    dividerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 20 },
    divider: { flex: 1, height: 1, backgroundColor: colors.border },
    socialRow: { flexDirection: "row", gap: 12 },
    social: {
      flex: 1,
      height: 50,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.white,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    socialText: { fontSize: 15, fontWeight: "600", color: colors.text },
    switchRow: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  }),
);
