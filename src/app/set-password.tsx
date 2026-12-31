import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { PasswordFlow } from "@/components/PasswordFlow";
import { colors } from "@/lib/theme";

// Google se pehli dafa login par. Email par code aata hai, phir password set hota hai, aur app khul jati hai.
export default function SetPassword() {
  const me = useQuery(api.users.me);
  if (me === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Password set karein</Text>
      <Text style={styles.sub}>
        Ye account aap ke Google se bana hai. Aage email aur password se login karne ke liye pehle password set karein. Code aap ki email par bheja jayega.
      </Text>
      <PasswordFlow purpose="set" initialEmail={me?.email ?? ""} lockEmail />
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.white },
  content: { padding: 24, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: "800", color: colors.text },
  sub: { color: colors.muted, marginTop: 6, marginBottom: 12 },
});
