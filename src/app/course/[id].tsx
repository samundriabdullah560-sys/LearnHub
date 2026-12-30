import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { colors, formatHours, percent } from "@/lib/theme";

export default function CourseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const courseId = id as Id<"courses">;
  const course = useQuery(api.courses.getCourse, { courseId });
  const enroll = useMutation(api.courses.enroll);
  const toggleSave = useMutation(api.courses.toggleSave);
  const completeLesson = useMutation(api.courses.completeCurrentLesson);

  const back = (
    <Pressable style={styles.iconBtn} onPress={() => router.back()}>
      <Ionicons name="chevron-back" size={22} color={colors.text} />
    </Pressable>
  );

  if (course === undefined) {
    return <View style={styles.screen}>{back}</View>;
  }
  if (course === null) {
    return (
      <View style={styles.screen}>
        {back}
        <Text style={styles.muted}>Ye course mila nahi.</Text>
      </View>
    );
  }

  const pct = percent(course.completedCount, course.lessonCount);
  const done = course.enrolled && course.lessonCount > 0 && course.completedCount >= course.lessonCount;
  const left = course.lessonCount - course.completedCount;

  async function run(fn: () => Promise<unknown>) {
    try {
      await fn();
    } catch (e) {
      Alert.alert("Masla", e instanceof Error ? e.message : "Kuch ghalat hua.");
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        {back}
        <Text style={styles.topTitle}>Course Detail</Text>
        <Pressable style={styles.iconBtn} onPress={() => run(() => toggleSave({ courseId }))}>
          <Ionicons name={course.saved ? "bookmark" : "bookmark-outline"} size={20} color={colors.primary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.heroTag}>{course.category.toUpperCase()} • {course.level.toUpperCase()}</Text>
          <Text style={styles.heroTitle}>{course.title}</Text>
          <Text style={styles.heroDesc}>{course.description}</Text>
          <Text style={styles.heroMeta}>
            {course.instructor} • {formatHours(course.totalMinutes)} • {course.lessonCount} Lessons
          </Text>
        </View>

        {course.enrolled ? (
          <View style={styles.progressCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Your Progress</Text>
              <Text style={styles.muted}>
                {course.completedCount} of {course.lessonCount} lessons completed
              </Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${pct}%` }]} />
              </View>
              <Text style={styles.muted}>{done ? "Course complete! 🎉" : `${left} lessons left`}</Text>
            </View>
            <Text style={styles.pct}>{pct}%</Text>
          </View>
        ) : null}

        <Text style={styles.section}>Lessons</Text>
        {course.lessons.length === 0 ? (
          <Text style={styles.muted}>Is course mein abhi koi lesson nahi hai.</Text>
        ) : (
          course.lessons.map((l, i) => (
            <View key={l._id} style={styles.lesson}>
              <View style={[styles.lessonIcon, l.status === "completed" && styles.lessonDone]}>
                {l.status === "completed" ? (
                  <Ionicons name="checkmark" size={18} color={colors.white} />
                ) : l.status === "current" ? (
                  <Ionicons name="play" size={16} color={colors.primary} />
                ) : (
                  <Text style={styles.lessonNum}>{i + 1}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.lessonTitle}>{l.title}</Text>
                {l.status === "current" ? <Text style={styles.inProgress}>In Progress</Text> : null}
              </View>
              <Text style={styles.muted}>{l.durationMinutes}m</Text>
              {l.status === "locked" ? (
                <Ionicons name="lock-closed-outline" size={16} color={colors.muted} />
              ) : l.status === "completed" ? (
                <Text style={styles.completedTag}>Completed</Text>
              ) : null}
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        {!course.enrolled ? (
          <Pressable style={styles.primaryBtn} onPress={() => run(() => enroll({ courseId }))}>
            <Text style={styles.primaryText}>Enroll Now</Text>
          </Pressable>
        ) : done ? (
          <View style={[styles.primaryBtn, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.primaryText, { color: colors.primaryDark }]}>Course Completed ✓</Text>
          </View>
        ) : (
          <Pressable style={styles.primaryBtn} onPress={() => run(() => completeLesson({ courseId }))}>
            <Ionicons name="checkmark-circle-outline" size={20} color={colors.white} />
            <Text style={styles.primaryText}>Complete Lesson</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingTop: 56 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, marginBottom: 12 },
  topTitle: { fontSize: 17, fontWeight: "700", color: colors.text },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { padding: 16, paddingBottom: 24 },
  hero: { backgroundColor: colors.primaryDark, borderRadius: 18, padding: 18, marginBottom: 16, gap: 6 },
  heroTag: { color: "#CFF5DF", fontSize: 11, fontWeight: "700" },
  heroTitle: { color: colors.white, fontSize: 24, fontWeight: "800" },
  heroDesc: { color: colors.white, opacity: 0.9 },
  heroMeta: { color: colors.white, fontSize: 13, marginTop: 4 },
  progressCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    gap: 12,
  },
  label: { fontSize: 16, fontWeight: "700", color: colors.text },
  muted: { color: colors.muted, fontSize: 13 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border, marginVertical: 8, overflow: "hidden" },
  fill: { height: 8, backgroundColor: colors.primary },
  pct: { fontSize: 26, fontWeight: "800", color: colors.primary },
  section: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 10 },
  lesson: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lessonIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  lessonDone: { backgroundColor: colors.primary },
  lessonNum: { color: colors.primaryDark, fontWeight: "700" },
  lessonTitle: { fontSize: 15, fontWeight: "600", color: colors.text },
  inProgress: { fontSize: 12, color: colors.primaryDark, fontWeight: "700", marginTop: 2 },
  completedTag: { fontSize: 12, color: colors.primaryDark, fontWeight: "700" },
  footer: { padding: 16, paddingBottom: 28, backgroundColor: colors.white, borderTopWidth: 1, borderColor: colors.border },
  primaryBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryText: { color: colors.white, fontSize: 17, fontWeight: "700" },
});
