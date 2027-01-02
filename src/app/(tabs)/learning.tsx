import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "convex/react";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../../../convex/_generated/api";
import { formatDuration, percent, themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";
import { courseIcon, tagStyle } from "@/lib/design";
import { Avatar } from "@/components/Avatar";

type Tab = "progress" | "completed" | "saved";

export default function Learning() {
  const { colors, t } = usePrefs();
  const styles = makeStyles(colors);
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
  const name = me?.name ?? t("Student");

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.brandRow}>
        <View style={styles.brandIcon}>
          <Ionicons name="school" size={16} color={colors.onPrimary} />
        </View>
        <Text style={styles.brand}>LearnHub</Text>
        <Text style={styles.brandSub}>LMS</Text>
        <View style={{ flex: 1 }} />
        <View style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={18} color={colors.text} />
        </View>
      </View>

      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t("My Learning")}</Text>
          <Text style={styles.sub}>{t("Track your progress and keep learning")}</Text>
        </View>
        <View style={styles.timePill}>
          <View style={styles.timeTop}>
            <Ionicons name="bar-chart" size={14} color={colors.primary} />
            <Text style={styles.timeValue}>{formatDuration(stats?.learningMinutes ?? 0)}</Text>
          </View>
          <Text style={styles.timeLabel}>{t("Learning Time")}</Text>
        </View>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileRow}>
          <View style={styles.avatarWrap}>
            <Avatar url={me?.avatarUrl} name={name} size={58} />
            <View style={styles.onlineDot} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.name}>{name}</Text>
            <View style={styles.roleBadge}>
              <Ionicons name="briefcase" size={11} color={colors.primaryDark} />
              <Text style={styles.roleText}>{t("Intern Student")}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </View>
        <View style={styles.statsRow}>
          <Stat icon="play-circle-outline" value={stats?.enrolled ?? 0} label={t("Enrolled")} />
          <Stat icon="checkmark-circle-outline" value={stats?.completed ?? 0} label={t("Completed")} />
          <Stat icon="trophy-outline" value={stats?.xp ?? 0} label={t("XP Points")} />
        </View>
      </View>

      <View style={styles.tabsRow}>
        {(["progress", "completed", "saved"] as Tab[]).map((key) => (
          <Pressable key={key} onPress={() => setTab(key)} style={[styles.tab, tab === key && styles.tabActive]}>
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>
              {key === "progress" ? t("In Progress") : key === "completed" ? t("Completed") : t("Saved")}
            </Text>
          </Pressable>
        ))}
        <Pressable style={styles.filterBtn}>
          <Ionicons name="options-outline" size={18} color={colors.primary} />
        </Pressable>
      </View>

      {mine === undefined ? null : list.length === 0 ? (
        <Text style={styles.empty}>
          {tab === "saved"
            ? t("You have no saved courses.")
            : tab === "completed"
              ? t("No course completed yet.")
              : t("No course in progress right now.")}
        </Text>
      ) : (
        list.map((c) => {
          const pct = percent(c.completedCount, c.lessonCount);
          const done = c.enrolled && c.lessonCount > 0 && c.completedCount >= c.lessonCount;
          const tag = tagStyle(c.category);
          return (
            <Pressable key={c._id} style={styles.card} onPress={() => router.push(`/course/${c._id}`)}>
              {c.imageUrl ? null : (
                <View style={[styles.thumb, { backgroundColor: tag.bg }]}>
                  <Ionicons name={courseIcon(c.title, c.category)} size={30} color={tag.fg} />
                </View>
              )}
              <View style={styles.cardBody}>
                <View style={[styles.tag, { backgroundColor: tag.bg }]}>
                  <Text style={[styles.tagText, { color: tag.fg }]}>{c.category.toUpperCase()}</Text>
                </View>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {c.title}
                </Text>
                <Text style={styles.by}>
                  {c.instructor ? `${t("by")} ${c.instructor} • ` : ""}
                  {c.lessonCount} {t("Lessons")}
                </Text>
                {c.enrolled ? (
                  <View style={styles.progressLine}>
                    <Text style={styles.pct}>{pct}%</Text>
                    <Text style={styles.count}>
                      {c.completedCount} {t("of")} {c.lessonCount} {t("lessons")}
                      {done ? "  ✓" : ""}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${c.enrolled ? pct : 0}%` }]} />
                </View>
                <View style={styles.cardFooter}>
                  {done ? (
                    <View style={styles.doneBtn}>
                      <Ionicons name="checkmark" size={14} color={colors.primaryDark} />
                      <Text style={styles.doneText}>{t("Completed")}</Text>
                    </View>
                  ) : (
                    <View style={styles.continueBtn}>
                      <Text style={styles.continueText}>{t("Continue")}</Text>
                      <Ionicons name="arrow-forward" size={14} color={colors.primary} />
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  value: number;
  label: string;
}) {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  return (
    <View style={styles.stat}>
      <View style={styles.statIcon}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 18, paddingTop: 58, paddingBottom: 28 },
    brandRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 16 },
    brandIcon: {
      width: 26,
      height: 26,
      borderRadius: 8,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    brand: { fontSize: 15, fontWeight: "800", color: colors.text },
    brandSub: { fontSize: 11, color: colors.primary, fontWeight: "700", marginTop: 2 },
    iconBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    titleRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 16 },
    title: { fontSize: 28, fontWeight: "800", color: colors.text },
    sub: { color: colors.muted, marginTop: 2 },
    timePill: {
      backgroundColor: colors.white,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      paddingVertical: 8,
      alignItems: "flex-end",
    },
    timeTop: { flexDirection: "row", alignItems: "center", gap: 4 },
    timeValue: { fontSize: 15, fontWeight: "800", color: colors.primary },
    timeLabel: { fontSize: 11, color: colors.muted },
    profileCard: {
      backgroundColor: colors.white,
      borderRadius: 20,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 16,
      gap: 14,
    },
    profileRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    avatarWrap: { position: "relative" },
    onlineDot: {
      position: "absolute",
      right: 2,
      bottom: 2,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.primary,
      borderWidth: 2,
      borderColor: colors.white,
    },
    name: { fontSize: 18, fontWeight: "800", color: colors.text },
    roleBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      alignSelf: "flex-start",
      backgroundColor: colors.primarySoft,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    roleText: { color: colors.primaryDark, fontSize: 12, fontWeight: "700" },
    statsRow: {
      flexDirection: "row",
      borderTopWidth: 1,
      borderColor: colors.border,
      paddingTop: 14,
    },
    stat: { flex: 1, alignItems: "center", gap: 4 },
    statIcon: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    statValue: { fontSize: 17, fontWeight: "800", color: colors.text },
    statLabel: { fontSize: 12, color: colors.muted },
    tabsRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16 },
    tab: {
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: 12,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.border,
    },
    tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    tabText: { color: colors.text, fontWeight: "600" },
    tabTextActive: { color: colors.onPrimary },
    filterBtn: {
      marginLeft: "auto",
      width: 38,
      height: 38,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.white,
    },
    empty: { color: colors.muted, marginTop: 8 },
    card: {
      flexDirection: "row",
      backgroundColor: colors.white,
      borderRadius: 18,
      padding: 12,
      gap: 12,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    thumb: { width: 112, height: 128, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    cardBody: { flex: 1, gap: 4 },
    tag: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    tagText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.4 },
    cardTitle: { fontSize: 16, fontWeight: "800", color: colors.text },
    by: { fontSize: 12, color: colors.muted },
    progressLine: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
    pct: { fontSize: 13, fontWeight: "800", color: colors.primary },
    count: { fontSize: 12, color: colors.muted },
    track: { height: 6, borderRadius: 3, backgroundColor: colors.border, marginTop: 4, overflow: "hidden" },
    fill: { height: 6, borderRadius: 3, backgroundColor: colors.primary },
    cardFooter: { alignItems: "flex-end", marginTop: 4 },
    continueBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    continueText: { color: colors.primary, fontWeight: "700", fontSize: 13 },
    doneBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.primarySoft,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    doneText: { color: colors.primaryDark, fontWeight: "700", fontSize: 13 },
  }),
);
