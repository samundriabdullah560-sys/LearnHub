import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Pressable, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import { CourseCard } from "@/components/CourseCard";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";
import { categoryIcon } from "@/lib/design";
import { Avatar } from "@/components/Avatar";

export default function Home() {
  const { colors, t } = usePrefs();
  const styles = makeStyles(colors);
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
    (c) => (category === "All" || c.category === category) && c.title.toLowerCase().includes(term),
  );
  const enrolled = (mine ?? []).filter((c) => c.enrolled);
  const recommended = matches.filter((c) => !c.enrolled);
  const firstName = me?.name?.split(" ")[0] ?? t("Student");

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.avatarRing}>
          <Avatar url={me?.avatarUrl} name={me?.name} size={44} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.hi}>{t("Welcome back 👋")}</Text>
          <Text style={styles.title}>
            {t("Hello")}, {firstName}
          </Text>
        </View>
        <Pressable style={styles.bell} onPress={() => {}}>
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
          <View style={styles.dot} />
        </Pressable>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput
          style={styles.search}
          placeholder={t("Search courses, topics...")}
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
        />
        <Pressable style={styles.filterBtn}>
          <Ionicons name="options-outline" size={18} color={colors.onPrimary} />
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }} contentContainerStyle={{ gap: 10 }}>
        {categories.map((c) => {
          const active = category === c;
          return (
            <Pressable key={c} onPress={() => setCategory(c)} style={[styles.chip, active && styles.chipActive]}>
              <Ionicons
                name={c === "All" ? "grid-outline" : categoryIcon(c)}
                size={15}
                color={active ? colors.onPrimary : colors.text}
              />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{c === "All" ? t("All") : c}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.banner}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={styles.bannerSmall}>{t("LEARN ANYTIME, ANYWHERE")}</Text>
          <Text style={styles.bannerTitle}>{t("Continue Learning")}</Text>
          <Text style={styles.bannerSub}>
            {courses?.length ?? 0} {t("courses")}
          </Text>
          <View style={styles.bannerBtn}>
            <Text style={styles.bannerBtnText}>{t("Explore Courses")}</Text>
            <Ionicons name="arrow-forward" size={14} color={colors.primaryDark} />
          </View>
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.section}>{t("My Courses")}</Text>
        <Text style={styles.seeAll}>{t("See All")} ›</Text>
      </View>
      {mine === undefined ? null : enrolled.length === 0 ? (
        <Text style={styles.empty}>{t("You are not enrolled in any course yet.")}</Text>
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
        <Text style={styles.section}>{t("Recommended for You")}</Text>
        <Text style={styles.seeAll}>{t("See All")} ›</Text>
      </View>
      {courses === undefined ? null : recommended.length === 0 ? (
        <Text style={styles.empty}>
          {(courses?.length ?? 0) === 0 ? t("No courses available yet.") : t("No course found.")}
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

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 18, paddingTop: 58, paddingBottom: 28 },
    header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 },
    avatarRing: {
      padding: 2,
      borderRadius: 30,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    hi: { color: colors.muted, fontSize: 13 },
    title: { fontSize: 24, fontWeight: "800", color: colors.text },
    bell: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.white,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    dot: {
      position: "absolute",
      top: 10,
      right: 11,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
    },
    searchRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.white,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      paddingLeft: 14,
      paddingRight: 6,
      height: 52,
      marginBottom: 14,
    },
    search: { flex: 1, fontSize: 15, color: colors.text },
    filterBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 14,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { color: colors.text, fontWeight: "600", fontSize: 14 },
    chipTextActive: { color: colors.onPrimary },
    banner: {
      backgroundColor: colors.primary,
      borderRadius: 22,
      padding: 22,
      marginBottom: 22,
      overflow: "hidden",
    },
    bannerSmall: { color: "#D1FADF", fontSize: 11, fontWeight: "700", letterSpacing: 1 },
    bannerTitle: { color: colors.onPrimary, fontSize: 26, fontWeight: "800" },
    bannerSub: { color: colors.onPrimary, fontSize: 15, opacity: 0.95 },
    bannerBtn: {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.white,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      marginTop: 8,
    },
    bannerBtnText: { color: colors.primaryDark, fontWeight: "700", fontSize: 13 },
    sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
    section: { fontSize: 19, fontWeight: "800", color: colors.text },
    seeAll: { color: colors.primary, fontWeight: "700", fontSize: 14 },
    empty: { color: colors.muted, marginBottom: 18 },
  }),
);
