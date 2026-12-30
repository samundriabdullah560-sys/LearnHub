import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { colors, formatHours, percent } from "@/lib/theme";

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

export function CourseCard(props: Props) {
  const pct = percent(props.completedCount ?? 0, props.lessonCount);
  return (
    <Pressable onPress={props.onPress} style={styles.card}>
      {props.imageUrl ? (
        <Image source={{ uri: props.imageUrl }} style={styles.thumb} contentFit="cover" />
      ) : (
        <View style={[styles.thumb, styles.thumbFallback]}>
          <Text style={styles.thumbText}>{props.category.slice(0, 2).toUpperCase()}</Text>
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.category}>{props.category.toUpperCase()}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {props.title}
        </Text>
        <Text style={styles.meta}>
          {props.lessonCount} Lessons • {formatHours(props.totalMinutes)} • {props.instructor}
        </Text>
        {props.showProgress ? (
          <>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${pct}%` }]} />
            </View>
            <Text style={styles.meta}>{pct}% completed</Text>
          </>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 12,
    gap: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: 96, height: 96, borderRadius: 12, backgroundColor: colors.dark },
  thumbFallback: { alignItems: "center", justifyContent: "center", backgroundColor: colors.primarySoft },
  thumbText: { fontSize: 22, fontWeight: "800", color: colors.primaryDark },
  body: { flex: 1, justifyContent: "center", gap: 4 },
  category: { fontSize: 11, fontWeight: "700", color: colors.primaryDark },
  title: { fontSize: 16, fontWeight: "700", color: colors.text },
  meta: { fontSize: 12, color: colors.muted },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.border, marginTop: 4, overflow: "hidden" },
  fill: { height: 6, backgroundColor: colors.primary },
});
