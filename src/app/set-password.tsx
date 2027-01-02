import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAction, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";

const ERRORS: Record<string, string> = {
  NOT_LOGGED_IN: "Pehle login karein.",
  WEAK_PASSWORD: "Password kam az kam 8 characters ka ho.",
  NO_EMAIL: "Is account par email nahi mili. Support se rabta karein.",
  TAKEN: "Ye email pehle se kisi account par hai.",
};

// Google se pehli dafa login par. Google ne email verify ki hai, is liye sirf password set karna hai.
export default function SetPassword() {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  const me = useQuery(api.users.me);
  const setPassword = useAction(api.passwordReset.setPasswordAfterGoogle);
  const [password, setPasswordText] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (me === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  async function save() {
    setError(null);
    if (password.length < 8) return setError(ERRORS.WEAK_PASSWORD);
    if (password !== confirm) return setError("Dono password ek jaise nahi hain.");
    setBusy(true);
    try {
      const res = await setPassword({ password });
      if (!res.ok) return setError(ERRORS[res.error] ?? "Kuch masla hua. Dobara koshish karein.");
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kuch masla hua.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Password set karein</Text>
      <Text style={styles.sub}>
        Ye account aap ke Google se bana hai. Aage email aur password se login karne ke liye password set karein.
      </Text>

      <Text style={styles.label}>Email</Text>
      <TextInput style={[styles.input, styles.inputLocked]} value={me?.email ?? ""} editable={false} />

      <Text style={styles.label}>Naya password</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPasswordText}
        placeholder="kam az kam 8 characters"
        placeholderTextColor={colors.muted}
        secureTextEntry
        autoCapitalize="none"
      />

      <Text style={styles.label}>Password dobara likhein</Text>
      <TextInput
        style={styles.input}
        value={confirm}
        onChangeText={setConfirm}
        placeholder="password dobara"
        placeholderTextColor={colors.muted}
        secureTextEntry
        autoCapitalize="none"
      />

      <Pressable style={[styles.btn, busy && { opacity: 0.7 }]} onPress={save} disabled={busy}>
        {busy ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.btnText}>Password save karein</Text>}
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.white },
    center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.white },
    content: { padding: 24, paddingTop: 60 },
    title: { fontSize: 28, fontWeight: "800", color: colors.text },
    sub: { color: colors.muted, marginTop: 6, marginBottom: 12 },
    label: { fontSize: 14, fontWeight: "600", color: colors.text, marginTop: 12, marginBottom: 6 },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      height: 52,
      paddingHorizontal: 14,
      fontSize: 15,
      color: colors.text,
      backgroundColor: colors.white,
    },
    inputLocked: { backgroundColor: colors.bg, color: colors.muted },
    btn: {
      marginTop: 20,
      backgroundColor: colors.primary,
      borderRadius: 16,
      height: 54,
      alignItems: "center",
      justifyContent: "center",
    },
    btnText: { color: colors.onPrimary, fontSize: 16, fontWeight: "700" },
    error: { color: colors.danger, marginTop: 10 },
  }),
);
