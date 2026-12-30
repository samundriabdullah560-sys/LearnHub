import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/lib/theme";

// Offline download abhi implement nahi hua. Ye screen sirf placeholder hai.
export default function Downloads() {
  return (
    <View style={styles.screen}>
      <Ionicons name="download-outline" size={48} color={colors.primary} />
      <Text style={styles.title}>Downloads</Text>
      <Text style={styles.sub}>Offline downloads jald aa rahe hain.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg, gap: 8 },
  title: { fontSize: 22, fontWeight: "800", color: colors.text },
  sub: { color: colors.muted },
});
