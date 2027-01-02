import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";
import { Avatar } from "@/components/Avatar";
import { pickAndUploadAvatar } from "@/lib/avatar";

export default function Profile() {
  const { colors, t } = usePrefs();
  const styles = makeStyles(colors);
  const me = useQuery(api.users.me);
  const stats = useQuery(api.users.stats);
  const updateName = useMutation(api.users.updateName);
  const generateAvatarUrl = useMutation(api.users.generateAvatarUploadUrl);
  const setAvatar = useMutation(api.users.setAvatar);
  const { signOut } = useAuthActions();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");

  async function save() {
    try {
      await updateName({ name });
      setEditing(false);
    } catch (e) {
      Alert.alert(t("Problem"), e instanceof Error ? e.message : t("Could not save."));
    }
  }

  async function changePhoto() {
    try {
      await pickAndUploadAvatar(
        () => generateAvatarUrl(),
        (id) => setAvatar({ storageId: id as Id<"_storage"> }),
      );
    } catch (e) {
      Alert.alert(t("Problem"), e instanceof Error ? e.message : t("Could not change the photo."));
    }
  }

  function soon(label: string) {
    Alert.alert(t("Not available yet"), `${t(label)} ${t("is coming soon.")}`);
  }

  const version = Constants.expoConfig?.version ?? "";
  const displayName = me?.name ?? t("Student");

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.brandRow}>
        <View style={styles.brandIcon}>
          <Ionicons name="school" size={16} color={colors.onPrimary} />
        </View>
        <Text style={styles.brand}>LearnHub</Text>
        <Text style={styles.brandSub}>LMS</Text>
      </View>

      <Text style={styles.title}>{t("My Profile")}</Text>
      <Text style={styles.sub}>{t("Manage your account and preferences")}</Text>

      <View style={styles.card}>
        <Pressable style={styles.bigAvatarWrap} onPress={changePhoto}>
          <Avatar url={me?.avatarUrl} name={displayName} size={96} fontSize={36} style={styles.bigAvatar} />
          <View style={styles.editBadge}>
            <Ionicons name="camera" size={13} color={colors.onPrimary} />
          </View>
        </Pressable>

        {editing ? (
          <View style={{ width: "100%", gap: 10 }}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder={t("Enter your name")}
              placeholderTextColor={colors.muted}
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => setEditing(false)}>
                <Text style={styles.btnGhostText}>{t("Cancel")}</Text>
              </Pressable>
              <Pressable style={styles.btn} onPress={save}>
                <Text style={styles.btnText}>{t("Save")}</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <Text style={styles.name}>{displayName}</Text>
            <View style={styles.roleBadge}>
              <Ionicons name="briefcase" size={12} color={colors.primaryDark} />
              <Text style={styles.roleText}>{t("Intern Student")}</Text>
            </View>
            <Pressable
              style={styles.editBtn}
              onPress={() => {
                setName(me?.name ?? "");
                setEditing(true);
              }}
            >
              <Text style={styles.editText}>{t("Edit Profile")}</Text>
              <Ionicons name="create-outline" size={16} color={colors.primaryDark} />
            </Pressable>
          </>
        )}

        <View style={styles.statsRow}>
          <Stat icon="play-circle-outline" value={stats?.enrolled ?? 0} label={t("Enrolled")} />
          <Stat icon="checkmark-circle-outline" value={stats?.completed ?? 0} label={t("Completed")} />
          <Stat icon="trophy-outline" value={stats?.xp ?? 0} label={t("XP Points")} />
        </View>
      </View>

      <View style={styles.menu}>
        <MenuRow
          icon="book-outline"
          title={t("My Courses")}
          sub={`${stats?.enrolled ?? 0} ${t("courses enrolled")}`}
          onPress={() => router.push("/learning")}
        />
        <MenuRow icon="settings-outline" title={t("Settings")} sub={t("Notifications, language & more")} onPress={() => router.push("/settings")} />
        <MenuRow icon="notifications-outline" title={t("Notifications")} sub={t("Manage alerts & reminders")} onPress={() => soon("Notifications")} />
        <MenuRow icon="shield-checkmark-outline" title={t("Privacy & Security")} sub={t("Password and account security")} onPress={() => router.push("/privacy")} />
        <MenuRow icon="help-circle-outline" title={t("Help & Support")} sub={t("FAQs and contact support")} onPress={() => router.push("/help")} />
        <MenuRow icon="document-text-outline" title={t("About LearnHub")} sub={`${t("Version")} ${version}`} onPress={() => router.push("/about")} last />
      </View>

      <Pressable style={styles.logout} onPress={() => signOut()}>
        <Ionicons name="log-out-outline" size={20} color={colors.onPrimary} />
        <Text style={styles.logoutText}>{t("Logout")}</Text>
      </Pressable>
      <Text style={styles.version}>
        {t("Version")} {version}
      </Text>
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

function MenuRow({
  icon,
  title,
  sub,
  onPress,
  last,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  sub: string;
  onPress: () => void;
  last?: boolean;
}) {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);
  return (
    <Pressable onPress={onPress} style={[styles.row, !last && styles.rowBorder]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.statLabel}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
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
    title: { fontSize: 28, fontWeight: "800", color: colors.text },
    sub: { color: colors.muted, marginTop: 2 },
    card: {
      backgroundColor: colors.white,
      borderRadius: 22,
      padding: 20,
      alignItems: "center",
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 16,
      marginBottom: 18,
    },
    bigAvatarWrap: { position: "relative", marginBottom: 4 },
    bigAvatar: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.primarySoft,
      borderWidth: 3,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    editBadge: {
      position: "absolute",
      right: 0,
      bottom: 2,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.primary,
      borderWidth: 2,
      borderColor: colors.white,
      alignItems: "center",
      justifyContent: "center",
    },
    name: { fontSize: 22, fontWeight: "800", color: colors.text },
    roleBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.primarySoft,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    roleText: { color: colors.primaryDark, fontSize: 12, fontWeight: "700" },
    editBtn: {
      flexDirection: "row",
      gap: 6,
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.primarySoft,
      marginTop: 4,
    },
    editText: { color: colors.primaryDark, fontWeight: "700", fontSize: 15 },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 12,
      fontSize: 15,
      color: colors.text,
    },
    btn: { flex: 1, backgroundColor: colors.primary, borderRadius: 12, padding: 12, alignItems: "center" },
    btnText: { color: colors.onPrimary, fontWeight: "700" },
    btnGhost: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border },
    btnGhostText: { color: colors.text, fontWeight: "700" },
    statsRow: {
      flexDirection: "row",
      width: "100%",
      borderTopWidth: 1,
      borderColor: colors.border,
      paddingTop: 14,
      marginTop: 6,
    },
    stat: { flex: 1, alignItems: "center", gap: 4 },
    statIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.primarySoft,
      alignItems: "center",
      justifyContent: "center",
    },
    statValue: { fontSize: 18, fontWeight: "800", color: colors.text },
    statLabel: { fontSize: 12, color: colors.muted },
    menu: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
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
    logout: {
      marginTop: 20,
      backgroundColor: colors.danger,
      borderRadius: 16,
      height: 56,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    logoutText: { color: colors.onPrimary, fontSize: 17, fontWeight: "700" },
    version: { textAlign: "center", color: colors.muted, fontSize: 12, marginTop: 12 },
  }),
);
