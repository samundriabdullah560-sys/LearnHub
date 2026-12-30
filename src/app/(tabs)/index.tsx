import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Pressable, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import { CourseCard } from "@/components/CourseCard";
import { colors } from "@/lib/theme";

export default function Home() {
  const me = useQuery(api.users.me);
  const courses = useQuery(api.courses.listCourses);
  const mine = useQuery(api.courses.myCourses);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set((courses ?? []).map((c) => c.category)))],
    [courses],
  );

  const term = search.trim().toLowerCase();
  const matches = (courses ?? []).filter(
    (c) =>
      (category === "All" || c.category === category) &&
      c.title.toLowerCase().includes(term),
  );
  const enrolled = (mine ?? []).filter((c) => c.enrolled);
  const recommended = matches.filter((c) => !c.enrolled);
  const firstName = me?.name?.split(" ")[0] ?? "Student";
  const initial = (me?.name ?? "S").charAt(0).toUpperCase();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.hi}>Welcome back 👋</Text>
          <Text style={styles.title}>Hello, {firstName}</Text>
        </View>
        <Pressable style={styles.bell} onPress={() => {}}>
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={18} color={colors.muted} />
        <TextInput
          style={styles.search}
          placeholder="Search courses, topics..."
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
        {categories.map((c) => (
          <Pressable
            key={c}
            onPress={() => setCategory(c)}
            style={[styles.chip, category === c && styles.chipActive]}
          >
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.banner}>
        <Text style={styles.bannerSmall}>LEARN ANYTIME, ANYWHERE</Text>
        <Text style={styles.bannerTitle}>Continue Learning</Text>
        <Text style={styles.bannerSub}>
          with {courses?.length ?? 0} course{courses?.length === 1 ? "" : "s"}
        </Text>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.section}>My Courses</Text>
      </View>
      {mine === undefined ? null : enrolled.length === 0 ? (
        <Text style={styles.empty}>Abhi aap kisi course mein enrolled nahi hain.</Text>
      ) : (
        enrolled.map((c) => (
          <CourseCard
            key={c._id}
            title={c.title}
            category={c.category}
            instructor={c.instructor}
            imageUrl={c.imageUrl}
            lessonCount={c.lessonCount}
            totalMinutes={c.totalMinutes}
            completedCount={c.completedCount}
            showProgress
            onPress={() => router.push(`/course/${c._id}`)}
          />
        ))
      )}

      <View style={styles.sectionRow}>
        <Text style={styles.section}>Recommended for You</Text>
      </View>
      {courses === undefined ? null : recommended.length === 0 ? (
        <Text style={styles.empty}>
          {(courses?.length ?? 0) === 0 ? "Abhi koi course nahi hai." : "Koi course nahi mila."}
        </Text>
      ) : (
        recommended.map((c) => (
          <CourseCard
            key={c._id}
            title={c.title}
            category={c.category}
            instructor={c.instructor}
            imageUrl={c.imageUrl}
            lessonCount={c.lessonCount}
            totalMinutes={c.totalMinutes}
            onPress={() => router.push(`/course/${c._id}`)}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingTop: 56, paddingBottom: 32 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: colors.white, fontWeight: "800", fontSize: 18 },
  hi: { color: colors.muted, fontSize: 13 },
  title: { fontSize: 22, fontWeight: "800", color: colors.text },
  bell: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  search: { flex: 1, fontSize: 15, color: colors.text },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: "600" },
  chipTextActive: { color: colors.white },
  banner: {
    backgroundColor: colors.primaryDark,
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
  },
  bannerSmall: { color: "#CFF5DF", fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  bannerTitle: { color: colors.white, fontSize: 24, fontWeight: "800", marginTop: 6 },
  bannerSub: { color: colors.white, fontSize: 15, marginTop: 4 },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  section: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 10 },
  empty: { color: colors.muted, marginBottom: 16 },
});
