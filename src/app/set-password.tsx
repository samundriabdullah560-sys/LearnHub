import { Alert, ScrollView, StyleSheet, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PasswordFlow } from "@/components/PasswordFlow";
import { colors } from "@/lib/theme";

// Google se login hone wale user ke liye: email par code, phir password set. Baad mein email + password se login.
export default function SetPassword() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable style={styles.back} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={22} color={colors.text} />
      </Pressable>
      <Text style={styles.title}>Set Password</Text>
      <Text style={styles.sub}>Email aur password set karein taake baad mein email se bhi login ho sake.</Text>
      <PasswordFlow
        purpose="set"
        onDone={() => {
          Alert.alert("Ho gaya", "Password set ho gaya. Ab email aur password se login ho sakta hai.");
          router.back();
        }}
      />
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
});
