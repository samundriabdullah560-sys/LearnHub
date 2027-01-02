import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PasswordFlow, useLoginAfterReset } from "@/components/PasswordFlow";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";

export default function Forgot() {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  const loginAfterReset = useLoginAfterReset();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable style={styles.back} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={22} color={colors.text} />
      </Pressable>
      <Text style={styles.title}>Forgot Password</Text>
      <Text style={styles.sub}>Apni email daalein, code aap ki email par aayega.</Text>
      <PasswordFlow
        purpose="reset"
        onDone={async (email, password) => {
          const ok = await loginAfterReset(email, password);
          if (!ok) throw new Error("Password save ho gaya. Ab login screen par naye password se login karein.");
        }}
      />
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.white },
    content: { padding: 24, paddingTop: 60 },
    back: {
      width: 40,
      height: 40,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    title: { fontSize: 28, fontWeight: "800", color: colors.text },
    sub: { color: colors.muted, marginTop: 4, marginBottom: 12 },
  }),
);
