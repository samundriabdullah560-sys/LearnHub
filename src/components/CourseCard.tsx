import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { formatHours, percent, themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";
import { courseIcon, tagStyle } from "@/lib/design";

type Props = {
  title: string;
  category: string;
  instructor: string;
  imageUrl?: string;
  lessonCount: number;
  totalMinutes: number;
  completedCount?: number;
  showProgress?: boolean;
  onPress: () => void;
};

// Home aur Learning dono ke liye ek hi card, design ki tarah.
export function CourseCard(props: Props) {
  const { colors, t } = usePrefs();
  const styles = cardStyles(colors);
  const pct = percent(props.completedCount ?? 0, props.lessonCount);
  const tag = tagStyle(props.category);
  return (
    <Pressable onPress={props.onPress} style={styles.card}>
      {props.imageUrl ? (
        <Image source={{ uri: props.imageUrl }} style={styles.thumb} contentFit="cover" />
      ) : (
        <View style={[styles.thumb, { backgroundColor: tag.bg }]}>
          <Ionicons name={courseIcon(props.title, props.category)} size={34} color={tag.fg} />
        </View>
      )}
      <View style={styles.body}>
        <View style={[styles.tag, { backgroundColor: tag.bg }]}>
          <Text style={[styles.tagText, { color: tag.fg }]}>{props.category.toUpperCase()}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {props.title}
        </Text>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={13} color={colors.muted} />
          <Text style={styles.meta}>
            {props.lessonCount} {t("Lessons")} • {formatHours(props.totalMinutes)}
          </Text>
        </View>
        {props.showProgress ? (
          <>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${pct}%` }]} />
            </View>
            <View style={styles.progressRow}>
              <Text style={styles.pct}>
                {pct}% {t("Completed")}
              </Text>
              <Text style={styles.continue}>{t("Continue ›")}</Text>
            </View>
          </>
        ) : null}
      </View>
    </Pressable>
  );
}

const cardStyles = themedStyles((colors) =>
  StyleSheet.create({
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
    thumb: {
      width: 112,
      height: 112,
      borderRadius: 14,
      backgroundColor: colors.dark,
      alignItems: "center",
      justifyContent: "center",
    },
    body: { flex: 1, justifyContent: "center", gap: 4 },
    tag: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    tagText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.4 },
    title: { fontSize: 16, fontWeight: "800", color: colors.text },
    metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    meta: { fontSize: 12, color: colors.muted },
    track: { height: 6, borderRadius: 3, backgroundColor: colors.border, marginTop: 6, overflow: "hidden" },
    fill: { height: 6, backgroundColor: colors.primary, borderRadius: 3 },
    progressRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 2 },
    pct: { fontSize: 12, color: colors.muted },
    continue: { fontSize: 13, fontWeight: "700", color: colors.primary },
  }),
);
