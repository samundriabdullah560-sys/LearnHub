import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { formatHours, percent, themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";
import { tagStyle } from "@/lib/design";
import { isDownloaded, removeOffline, saveOffline } from "@/lib/offline";
import { useState } from "react";

export default function CourseDetail() {
  const { colors, t } = usePrefs();
  const styles = makeStyles(colors);
  const { id } = useLocalSearchParams<{ id: string }>();
  const courseId = id as Id<"courses">;
  const course = useQuery(api.courses.getCourse, { courseId });
  const enroll = useMutation(api.courses.enroll);
  const toggleSave = useMutation(api.courses.toggleSave);
  const completeLesson = useMutation(api.courses.completeCurrentLesson);
  const [downloaded, setDownloaded] = useState(() => isDownloaded(courseId));

  const topBar = (right?: React.ReactNode) => (
    <View style={styles.topBar}>
      <Pressable style={styles.iconBtn} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={22} color={colors.text} />
      </Pressable>
      <Text style={styles.topTitle}>{t("Course Detail")}</Text>
      {right ?? <View style={styles.iconBtnGhost} />}
    </View>
  );

  if (course === undefined) return <View style={styles.screen}>{topBar()}</View>;
  if (course === null) {
    return (
      <View style={styles.screen}>
        {topBar()}
        <Text style={styles.muted}>{t("This course was not found.")}</Text>
      </View>
    );
  }

  const pct = percent(course.completedCount, course.lessonCount);
  const done = course.enrolled && course.lessonCount > 0 && course.completedCount >= course.lessonCount;
  const left = course.lessonCount - course.completedCount;
  const tag = tagStyle(course.category);

  async function run(fn: () => Promise<unknown>) {
    try {
      await fn();
    } catch (e) {
      Alert.alert(t("Problem"), e instanceof Error ? e.message : t("Something went wrong."));
    }
  }

  return (
    <View style={styles.screen}>
      {topBar(
        <Pressable style={styles.iconBtn} onPress={() => run(() => toggleSave({ courseId }))}>
          <Ionicons name={course.saved ? "bookmark" : "bookmark-outline"} size={18} color={colors.primary} />
        </Pressable>,
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            style={styles.search}
            placeholder={t("Search lessons, topics...")}
            placeholderTextColor={colors.muted}
          />
        </View>

        <View style={styles.hero}>
          <View style={styles.heroTag}>
            <Text style={styles.heroTagText}>
              {course.category.toUpperCase()} • {course.level.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.heroTitle}>{course.title}</Text>
          <Text style={styles.heroDesc}>{course.description}</Text>
          <View style={styles.heroMetaRow}>
            <Meta icon="bar-chart-outline" text={course.level} />
            <Meta icon="time-outline" text={formatHours(course.totalMinutes)} />
            <Meta icon="play-circle-outline" text={`${course.lessonCount} ${t("Lessons")}`} />
            {course.instructor ? <Meta icon="person-outline" text={course.instructor} /> : null}
          </View>
        </View>

        {course.enrolled ? (
          <View style={styles.progressCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>{t("Your Progress")}</Text>
              <Text style={styles.muted}>
                {course.completedCount} {t("of")} {course.lessonCount} {t("lessons")} {t("completed")}
              </Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${pct}%` }]} />
              </View>
              <Text style={styles.muted}>
                {done ? t("Course complete! 🎉") : `${t("Keep it up!")} ${left} ${t("lessons left")}`}
              </Text>
            </View>
            <Text style={styles.pct}>{pct}%</Text>
          </View>
        ) : null}

        <View style={styles.sectionRow}>
          <Text style={styles.section}>{t("Lessons")}</Text>
          <Text style={styles.seeAll}>
            {course.completedCount} {t("of")} {course.lessonCount}
          </Text>
        </View>

        {course.lessons.length === 0 ? (
          <Text style={styles.muted}>{t("This course has no lessons yet.")}</Text>
        ) : (
          course.lessons.map((l) => (
            <View key={l._id} style={styles.lesson}>
              <View
                style={[
                  styles.lessonIcon,
                  l.status === "completed" && { backgroundColor: colors.primary },
                  l.status === "current" && { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.white },
                ]}
              >
                {l.status === "completed" ? (
                  <Ionicons name="checkmark" size={18} color={colors.onPrimary} />
                ) : l.status === "current" ? (
                  <Ionicons name="play" size={16} color={colors.primary} />
                ) : (
                  <Ionicons name="play" size={14} color={colors.muted} />
                )}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.lessonTitleRow}>
                  <Text style={styles.lessonTitle} numberOfLines={1}>
                    {l.title}
                  </Text>
                  {l.status === "current" ? (
                    <View style={styles.inBadge}>
                      <Text style={styles.inBadgeText}>{t("In Progress")}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.muted}>
                  {l.durationMinutes} {t("min")}
                </Text>
              </View>
              {l.status === "completed" ? (
                <Text style={styles.completedTag}>{t("✓ Completed")}</Text>
              ) : l.status === "locked" ? (
                <Ionicons name="lock-closed-outline" size={16} color={colors.muted} />
              ) : (
                null
              )}
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        {!course.enrolled ? (
          <Pressable style={styles.primaryBtn} onPress={() => run(() => enroll({ courseId }))}>
            <Text style={styles.primaryText}>{t("Enroll Now")}</Text>
          </Pressable>
        ) : done ? (
          <View style={[styles.primaryBtn, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.primaryText, { color: colors.primaryDark }]}>{t("Course Completed ✓")}</Text>
          </View>
        ) : (
          <Pressable style={styles.primaryBtn} onPress={() => run(() => completeLesson({ courseId }))}>
            <Ionicons name="checkmark-circle-outline" size={20} color={colors.onPrimary} />
            <Text style={styles.primaryText}>{t("Complete Lesson")}</Text>
          </Pressable>
        )}
        <Pressable
          style={styles.offlineBtn}
          onPress={() => {
            try {
              if (downloaded) {
                removeOffline(courseId);
                setDownloaded(false);
              } else {
                saveOffline({
                  id: courseId,
                  title: course.title,
                  category: course.category,
                  instructor: course.instructor,
                  description: course.description,
                  lessons: course.lessons.map((l) => ({ title: l.title, durationMinutes: l.durationMinutes })),
                  savedAt: Date.now(),
                });
                setDownloaded(true);
              }
            } catch (e) {
              Alert.alert(t("Problem"), e instanceof Error ? e.message : t("Something went wrong."));
            }
          }}
        >
          <Ionicons name={downloaded ? "checkmark-done" : "download-outline"} size={18} color={colors.onPrimary} />
          <View>
            <Text style={styles.offlineText}>
              {downloaded ? t("Downloaded (tap to remove)") : t("Download for Offline")}
            </Text>
            <Text style={styles.offlineSub}>
              {course.lessonCount} {t("lessons")}
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

function Meta({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>["name"]; text: string }) {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={13} color={colors.onPrimary} />
      <Text style={styles.metaText}>{text}</Text>
    </View>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg, paddingTop: 58 },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 18,
      marginBottom: 12,
    },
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
    iconBtnGhost: { width: 40, height: 40 },
    content: { paddingHorizontal: 18, paddingBottom: 24 },
    searchRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.white,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      height: 46,
      marginBottom: 14,
    },
    search: { flex: 1, fontSize: 14, color: colors.text },
    hero: { backgroundColor: colors.primary, borderRadius: 22, padding: 20, marginBottom: 16, gap: 8 },
    heroTag: {
      alignSelf: "flex-start",
      backgroundColor: "rgba(255,255,255,0.2)",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    heroTagText: { color: colors.onPrimary, fontSize: 11, fontWeight: "700" },
    heroTitle: { color: colors.onPrimary, fontSize: 28, fontWeight: "800" },
    heroDesc: { color: colors.onPrimary, opacity: 0.92, fontSize: 14, lineHeight: 20 },
    heroMetaRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 4 },
    meta: { flexDirection: "row", alignItems: "center", gap: 4 },
    metaText: { color: colors.onPrimary, fontSize: 12, fontWeight: "600" },
    progressCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.white,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 18,
      gap: 12,
    },
    label: { fontSize: 17, fontWeight: "800", color: colors.text },
    muted: { color: colors.muted, fontSize: 13 },
    track: { height: 8, borderRadius: 4, backgroundColor: colors.border, marginVertical: 8, overflow: "hidden" },
    fill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
    pct: { fontSize: 28, fontWeight: "800", color: colors.primary },
    sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
    section: { fontSize: 19, fontWeight: "800", color: colors.text },
    seeAll: { color: colors.primary, fontWeight: "700" },
    lesson: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.white,
      borderRadius: 16,
      padding: 12,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    lessonIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.bg,
      alignItems: "center",
      justifyContent: "center",
    },
    lessonTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    lessonTitle: { fontSize: 15, fontWeight: "700", color: colors.text, flexShrink: 1 },
    inBadge: { backgroundColor: colors.primarySoft, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
    inBadgeText: { color: colors.primaryDark, fontSize: 10, fontWeight: "700" },
    completedTag: { fontSize: 12, color: colors.primaryDark, fontWeight: "700" },
    footer: {
      padding: 18,
      paddingBottom: 30,
      backgroundColor: colors.white,
      borderTopWidth: 1,
      borderColor: colors.border,
      gap: 10,
    },
    primaryBtn: {
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.primary,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    primaryText: { color: colors.onPrimary, fontSize: 17, fontWeight: "700" },
    offlineBtn: {
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.dark,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
    },
    offlineText: { color: colors.onPrimary, fontWeight: "700", fontSize: 15 },
    offlineSub: { color: "#9CA3AF", fontSize: 11, textAlign: "center" },
  }),
);
