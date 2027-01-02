import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  { icon: "book-outline", title: "Courses and lessons", body: "Browse courses, open lessons, and track your progress." },
  { icon: "download-outline", title: "Offline learning", body: "Download lessons and study them without internet." },
  { icon: "stats-chart-outline", title: "Your progress", body: "See enrolled and completed courses, learning time, and XP points." },
  { icon: "language-outline", title: "English and Urdu", body: "Switch the app language anytime from Settings." },
  { icon: "moon-outline", title: "Dark mode", body: "Turn on dark mode for comfortable reading at night." },
];

export default function About() {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  const version = Constants.expoConfig?.version ?? "";

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>About LearnHub</Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="school-outline" size={40} color={colors.primary} />
        </View>
        <Text style={styles.appName}>LearnHub</Text>
        <Text style={styles.tagline}>Learning Management System</Text>
        <Text style={styles.version}>Version {version}</Text>
      </View>

      <Text style={styles.body}>
        LearnHub is a learning app for students and interns. Learn from courses, track your progress, and keep lessons with you offline.
      </Text>

      <Text style={styles.section}>What you can do</Text>
      <View style={styles.card}>
        {FEATURES.map((item, index) => (
          <View key={item.title} style={[styles.row, index < FEATURES.length - 1 && styles.rowBorder]}>
            <View style={styles.rowIcon}>
              <Ionicons name={item.icon} size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowBody}>{item.body}</Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={styles.note}>© {new Date().getFullYear()} LearnHub. All rights reserved.</Text>
    </ScrollView>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 18, paddingTop: 58, paddingBottom: 28 },
    topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    topTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
    hero: { alignItems: "center", paddingVertical: 20 },
    heroIcon: {
      width: 84,
      height: 84,
      borderRadius: 28,
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    appName: { fontSize: 24, fontWeight: "800", color: colors.text, marginTop: 14 },
    tagline: { fontSize: 14, color: colors.muted, marginTop: 4 },
    version: { fontSize: 13, color: colors.muted, marginTop: 6 },
    body: { color: colors.text, fontSize: 14, lineHeight: 21, textAlign: "center", marginBottom: 4 },
    section: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.muted,
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginTop: 18,
      marginBottom: 8,
      marginLeft: 4,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    row: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14 },
    rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    rowIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    rowTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
    rowBody: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 18 },
    note: { color: colors.muted, fontSize: 12, marginTop: 18, textAlign: "center" },
  }),
);
