import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import {
  useSignInWithUsernamePassword,
  useSignUpWithUsernamePassword,
} from "@convex-dev/auth/methods/username-password/react";
import { useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { api } from "../../convex/_generated/api";
import { colors } from "@/lib/theme";

const logo = require("../../assets/images/icon.png");

// Convex site par bridge route jo login ke baad app ko wapas bhejta hai (convex/http.ts).
const GOOGLE_REDIRECT = `${process.env.EXPO_PUBLIC_CONVEX_SITE_URL}/mobile-return`;

export default function Login() {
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
      setError("Google sign-in shuru nahi ho saka.");
      return;
    }
    const result = await WebBrowser.openAuthSessionAsync(started.redirect.toString(), "learnhub://oauth");
    if (result.type !== "success") return; // user ne cancel kiya

    const params = new URL(result.url).searchParams;
    const code = params.get("convexAuthCode");
    if (!code || params.get("convexAuthError")) {
      setError("Google sign-in cancel ho gaya ya fail ho gaya.");
      return;
    }
    const done = await google.signIn({ code });
    if (done.status !== "complete") setError("Google sign-in fail ho gaya. Dobara koshish karein.");
  }

  async function submit() {
    setError(null);
    const username = email.trim();
    if (!username || !password) {
      setError("Email aur password dono likhein.");
      return;
    }
    if (mode === "signIn") {
      const result = await signIn.signIn({ username, password });
      if (result.status !== "complete") setError("Email ya password ghalat hai.");
      return;
    }
    const result = await signUp.signUp({ username, password });
    if (result.status === "complete") return;
    const e = result.userError.error;
    if (e === "USERNAME_TAKEN") setError("Ye email pehle se registered hai.");
    else if (e === "USERNAME_HAS_INVALID_CHARACTERS") setError("Email mein ajeeb characters hain.");
    else if (e === "PASSWORD_TOO_SHORT") setError("Password kam az kam 8 characters ka ho.");
    else if (e === "PASSWORD_TOO_COMMON") setError("Ye password bohat aam hai, koi aur chunein.");
    else setError("Kuch masla hua. Dobara koshish karein.");
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoRow}>
          <Image source={logo} style={styles.logo} />
          <Text style={styles.brand}>
            Internee<Text style={{ color: colors.primary }}>.pk</Text>
          </Text>
        </View>

        <Text style={styles.heading}>{mode === "signIn" ? "Welcome Back" : "Create Account"}</Text>
        <Text style={styles.sub}>
          {mode === "signIn" ? "Login to continue your learning journey." : "Apna account banayein."}
        </Text>

        <Text style={styles.label}>Email Address</Text>
        <Field icon="mail-outline">
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </Field>

        <Text style={styles.label}>Password</Text>
        <Field icon="lock-closed-outline">
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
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
            <Text style={styles.muted}>Remember me</Text>
          </Pressable>
          <Pressable onPress={() => Alert.alert("Abhi available nahi", "Password reset jald aa raha hai.")}>
            <Text style={styles.link}>Forgot Password?</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={[styles.primaryBtn, pending && { opacity: 0.7 }]} onPress={submit} disabled={pending}>
          {pending ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <Text style={styles.primaryText}>{mode === "signIn" ? "Login" : "Sign Up"}</Text>
              <Ionicons name="arrow-forward" size={20} color={colors.white} />
            </>
          )}
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.muted}>or continue with</Text>
          <View style={styles.divider} />
        </View>

        <View style={styles.socialRow}>
          <Pressable style={styles.social} onPress={signInWithGoogle} disabled={pending}>
            <Ionicons name="logo-google" size={18} color="#DB4437" />
            <Text style={styles.socialText}>Google</Text>
          </Pressable>
          <Pressable style={styles.social} onPress={() => Alert.alert("Abhi available nahi", "Facebook login jald aa raha hai.")}>
            <Ionicons name="logo-facebook" size={18} color="#1877F2" />
            <Text style={styles.socialText}>Facebook</Text>
          </Pressable>
        </View>

        <Pressable style={styles.switchRow} onPress={() => setMode(mode === "signIn" ? "signUp" : "signIn")}>
          <Text style={styles.muted}>
            {mode === "signIn" ? "Don't have an account? " : "Already have an account? "}
          </Text>
          <Text style={styles.link}>{mode === "signIn" ? "Sign Up" : "Login"}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ icon, children }: { icon: keyof typeof Ionicons.glyphMap; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <View style={styles.fieldIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 70, backgroundColor: colors.white, flexGrow: 1 },
  logoRow: { alignItems: "center", marginBottom: 24 },
  logo: { width: 72, height: 72, borderRadius: 18 },
  brand: { fontSize: 24, fontWeight: "800", color: colors.text, marginTop: 8 },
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
  primaryText: { color: colors.white, fontSize: 18, fontWeight: "700" },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 20 },
  divider: { flex: 1, height: 1, backgroundColor: colors.border },
  socialRow: { flexDirection: "row", gap: 12 },
  social: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  socialText: { fontSize: 15, fontWeight: "600", color: colors.text },
  switchRow: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
});
