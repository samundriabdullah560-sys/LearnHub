import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import { CourseCard } from "@/components/CourseCard";
import { colors, formatDuration } from "@/lib/theme";

type Tab = "progress" | "completed" | "saved";

export default function Learning() {
  const me = useQuery(api.users.me);
  const stats = useQuery(api.users.stats);
  const mine = useQuery(api.courses.myCourses);
  const [tab, setTab] = useState<Tab>("progress");

  const list = (mine ?? []).filter((c) => {
    const done = c.enrolled && c.lessonCount > 0 && c.completedCount >= c.lessonCount;
    if (tab === "saved") return c.saved;
    if (tab === "completed") return done;
    return c.enrolled && !done;
  });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>My Learning</Text>
      <Text style={styles.sub}>Track your progress and keep learning</Text>

      <View style={styles.statsCard}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(me?.name ?? "S").charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{me?.name ?? "Student"}</Text>
            <Text style={styles.muted}>Learning time: {formatDuration(stats?.learningMinutes ?? 0)}</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <Stat icon="play-circle-outline" value={stats?.enrolled ?? 0} label="Enrolled" />
          <Stat icon="checkmark-circle-outline" value={stats?.completed ?? 0} label="Completed" />
          <Stat icon="trophy-outline" value={stats?.xp ?? 0} label="XP Points" />
        </View>
      </View>

      <View style={styles.tabs}>
        {(["progress", "completed", "saved"] as Tab[]).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === "progress" ? "In Progress" : t === "completed" ? "Completed" : "Saved"}
            </Text>
          </Pressable>
        ))}
      </View>

      {mine === undefined ? null : list.length === 0 ? (
        <Text style={styles.empty}>
          {tab === "saved" ? "Koi saved course nahi hai." : tab === "completed" ? "Abhi koi course complete nahi hua." : "Abhi koi course in progress nahi hai."}
        </Text>
      ) : (
        list.map((c) => (
          <CourseCard
            key={c._id}
            title={c.title}
            category={c.category}
            instructor={c.instructor}
            imageUrl={c.imageUrl}
            lessonCount={c.lessonCount}
            totalMinutes={c.totalMinutes}
            completedCount={c.completedCount}
            showProgress={c.enrolled}
            onPress={() => router.push(`/course/${c._id}`)}
          />
        ))
      )}
    </ScrollView>
  );
}

function Stat({ icon, value, label }: { icon: keyof typeof Ionicons.glyphMap; value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingTop: 56, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: "800", color: colors.text },
  sub: { color: colors.muted, marginBottom: 16 },
  statsCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  userRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: colors.white, fontWeight: "800", fontSize: 18 },
  name: { fontSize: 17, fontWeight: "700", color: colors.text },
  muted: { color: colors.muted, fontSize: 13 },
  statsRow: { flexDirection: "row", justifyContent: "space-around", borderTopWidth: 1, borderColor: colors.border, paddingTop: 12 },
  stat: { alignItems: "center", gap: 4 },
  statValue: { fontSize: 18, fontWeight: "800", color: colors.text },
  tabs: { flexDirection: "row", gap: 8, marginBottom: 16 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { color: colors.text, fontWeight: "600" },
  tabTextActive: { color: colors.white },
  empty: { color: colors.muted, marginTop: 8 },
});
