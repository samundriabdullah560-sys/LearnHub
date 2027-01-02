import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";
import type { Lang } from "@/lib/i18n";

const LANGUAGES: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "ur", label: "اردو" },
];

export default function Settings() {
  const { colors, t, dark, lang, setDark, setLang } = usePrefs();
  const styles = makeStyles(colors);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>{t("Settings")}</Text>
        <View style={styles.backBtn} />
      </View>

      <Text style={styles.section}>{t("Appearance")}</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowIcon}>
            <Ionicons name={dark ? "moon" : "moon-outline"} size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>{t("Dark mode")}</Text>
            <Text style={styles.rowSub}>{t("Easy on the eyes at night")}</Text>
          </View>
          <Switch
            value={dark}
            onValueChange={setDark}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </View>
      </View>

      <Text style={styles.section}>{t("Language")}</Text>
      <View style={styles.card}>
        {LANGUAGES.map((item, index) => {
          const active = lang === item.code;
          return (
            <Pressable
              key={item.code}
              onPress={() => setLang(item.code)}
              style={[styles.row, index < LANGUAGES.length - 1 && styles.rowBorder]}
            >
              <View style={styles.rowIcon}>
                <Ionicons name="language-outline" size={18} color={colors.primary} />
              </View>
              <Text style={[styles.rowTitle, { flex: 1 }]}>{item.label}</Text>
              {active ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.note}>{t("Changes apply instantly.")}</Text>
    </ScrollView>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 18, paddingTop: 58, paddingBottom: 28 },
    topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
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
    section: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.muted,
      textTransform: "uppercase",
      letterSpacing: 0.6,
      marginTop: 14,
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
    row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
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
    rowSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
    note: { color: colors.muted, fontSize: 12, marginTop: 16, textAlign: "center" },
  }),
);
