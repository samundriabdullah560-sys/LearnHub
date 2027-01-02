import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAction } from "convex/react";
import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { api } from "../../convex/_generated/api";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";

const ERRORS: Record<string, string> = {
  NO_CODE: "Code nahi mila. Dobara code mangwayen.",
  EXPIRED: "Code expire ho gaya. Dobara code mangwayen.",
  TOO_MANY: "Bohat zyada ghalat koshish. Dobara code mangwayen.",
  WRONG_CODE: "Code ghalat hai.",
  WEAK_PASSWORD: "Password kam az kam 8 characters ka ho.",
  NOT_LOGGED_IN: "Pehle login karein.",
  TAKEN: "Ye email pehle se kisi account par hai.",
};

// Email par 6-digit code bhejta hai, phir code + naya password le kar password set karta hai.
// purpose "reset": Forgot password (login nahi hai). purpose "set": logged-in user (Google wale).
export function PasswordFlow({
  purpose,
  initialEmail,
  lockEmail,
  onDone,
}: {
  purpose: "reset" | "set";
  initialEmail?: string;
  lockEmail?: boolean;
  onDone?: (email: string, password: string) => Promise<void> | void;
}) {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  const requestCode = useAction(api.passwordReset.requestCode);
  const confirmCode = useAction(api.passwordReset.confirmCode);
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState(initialEmail ?? "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const emailLocked = lockEmail === true;

  async function sendCode() {
    setError(null);
    setInfo(null);
    if (!email.trim().includes("@")) return setError("Sahi email likhein.");
    setBusy(true);
    try {
      await requestCode({ email: email.trim(), purpose });
      setStep("code");
      setInfo("Code aap ki email par bhej diya gaya hai. Spam folder bhi check karein.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Code nahi bheja ja saka.");
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    setError(null);
    if (code.trim().length !== 6) return setError("6 digit ka code likhein.");
    setBusy(true);
    try {
      const res = await confirmCode({ email: email.trim(), code: code.trim(), newPassword: password, purpose });
      if (!res.ok) return setError(ERRORS[res.error] ?? "Kuch masla hua. Dobara koshish karein.");
      await onDone?.(email.trim().toLowerCase(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kuch masla hua.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Email</Text>
      <TextInput
        style={[styles.input, emailLocked && styles.inputLocked]}
        value={email}
        onChangeText={setEmail}
        placeholder="aap@gmail.com"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        editable={step === "email" && !emailLocked}
      />

      {step === "email" ? (
        <Pressable style={[styles.btn, busy && { opacity: 0.7 }]} onPress={sendCode} disabled={busy}>
          {busy ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.btnText}>Code bhejein</Text>}
        </Pressable>
      ) : (
        <>
          <Text style={styles.label}>6 digit code</Text>
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
          />
          <Text style={styles.label}>Naya password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="kam az kam 8 characters"
            placeholderTextColor={colors.muted}
            secureTextEntry
            autoCapitalize="none"
          />
          <Pressable style={[styles.btn, busy && { opacity: 0.7 }]} onPress={submit} disabled={busy}>
            {busy ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={styles.btnText}>Password save karein</Text>
            )}
          </Pressable>
          <Pressable onPress={sendCode} disabled={busy}>
            <Text style={styles.link}>Code dobara bhejein</Text>
          </Pressable>
        </>
      )}

      {info ? <Text style={styles.info}>{info}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function useLoginAfterReset() {
  const { signIn } = useSignInWithUsernamePassword(api.auth);
  return async (email: string, password: string) => {
    const res = await signIn({ username: email, password });
    return res.status === "complete";
  };
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    wrap: { gap: 8 },
    label: { fontSize: 14, fontWeight: "600", color: colors.text, marginTop: 8 },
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
      marginTop: 14,
      backgroundColor: colors.primary,
      borderRadius: 16,
      height: 54,
      alignItems: "center",
      justifyContent: "center",
    },
    btnText: { color: colors.onPrimary, fontSize: 16, fontWeight: "700" },
    link: { color: colors.primary, fontWeight: "700", textAlign: "center", marginTop: 10 },
    info: { color: colors.primaryDark, marginTop: 8 },
    error: { color: colors.danger, marginTop: 8 },
  }),
);
