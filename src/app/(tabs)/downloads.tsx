import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { formatHours, themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";
import { courseIcon, tagStyle } from "@/lib/design";
import { listOffline, removeOffline, type OfflineCourse } from "@/lib/offline";

export default function Downloads() {
  const { colors, t } = usePrefs();
  const styles = makeStyles(colors);
  const [items, setItems] = useState<OfflineCourse[]>([]);

  // Jab tab khule to saved courses dobara load hon.
  useFocusEffect(
    useCallback(() => {
      listOffline().then(setItems).catch(() => setItems([]));
    }, []),
  );

  function remove(course: OfflineCourse) {
    Alert.alert(t("Remove download?"), course.title, [
      { text: t("Cancel"), style: "cancel" },
      {
        text: t("Remove"),
        style: "destructive",
        onPress: () => {
          removeOffline(course.id);
          setItems((prev) => prev.filter((c) => c.id !== course.id));
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>{t("Downloads")}</Text>
      <Text style={styles.sub}>{t("These courses are saved on your phone and open without internet.")}</Text>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="download-outline" size={40} color={colors.primary} />
          <Text style={styles.emptyText}>{t("No course has been downloaded yet.")}</Text>
          <Text style={styles.sub}>{t('Tap "Download for Offline" on any course screen.')}</Text>
        </View>
      ) : (
        items.map((c) => {
          const tag = tagStyle(c.category);
          const minutes = c.lessons.reduce((sum, l) => sum + l.durationMinutes, 0);
          return (
            <Pressable key={c.id} style={styles.card} onPress={() => router.push(`/course/${c.id}`)}>
              <View style={[styles.thumb, { backgroundColor: tag.bg }]}>
                <Ionicons name={courseIcon(c.title, c.category)} size={30} color={tag.fg} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={[styles.tag, { backgroundColor: tag.bg }]}>
                  <Text style={[styles.tagText, { color: tag.fg }]}>{c.category.toUpperCase()}</Text>
                </View>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {c.title}
                </Text>
                <Text style={styles.sub}>
                  {c.lessons.length} {t("lessons")} • {formatHours(minutes)}
                </Text>
              </View>
              <Pressable onPress={() => remove(c)} hitSlop={10}>
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 18, paddingTop: 58, paddingBottom: 28 },
    title: { fontSize: 28, fontWeight: "800", color: colors.text },
    sub: { color: colors.muted, fontSize: 13, marginTop: 2 },
    empty: { alignItems: "center", gap: 8, marginTop: 60 },
    emptyText: { color: colors.text, fontSize: 16, fontWeight: "700" },
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.white,
      borderRadius: 18,
      padding: 12,
      marginTop: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    thumb: { width: 84, height: 84, borderRadius: 14, alignItems: "center", justifyContent: "center" },
    tag: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    tagText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.4 },
    cardTitle: { fontSize: 15, fontWeight: "800", color: colors.text },
  }),
);
