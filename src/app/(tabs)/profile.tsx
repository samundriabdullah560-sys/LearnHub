import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { api } from "../../../convex/_generated/api";
import { colors } from "@/lib/theme";

export default function Profile() {
  const me = useQuery(api.users.me);
  const stats = useQuery(api.users.stats);
  const updateName = useMutation(api.users.updateName);
  const { signOut } = useAuthActions();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");

  async function save() {
    try {
      await updateName({ name });
      setEditing(false);
    } catch (e) {
      Alert.alert("Masla", e instanceof Error ? e.message : "Save nahi ho saka.");
    }
  }

  function soon(label: string) {
    Alert.alert("Abhi available nahi", `${label} jald aa raha hai.`);
  }

  const version = Constants.expoConfig?.version ?? "";

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>My Profile</Text>
      <Text style={styles.sub}>Manage your account and preferences</Text>

      <View style={styles.card}>
        <View style={styles.avatarBig}>
          <Text style={styles.avatarText}>{(me?.name ?? "S").charAt(0).toUpperCase()}</Text>
        </View>
        {editing ? (
          <View style={{ width: "100%", gap: 10 }}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Apna naam likhein"
              placeholderTextColor={colors.muted}
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => setEditing(false)}>
                <Text style={styles.btnGhostText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.btn} onPress={save}>
                <Text style={styles.btnText}>Save</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <Text style={styles.name}>{me?.name ?? "Student"}</Text>
            <Pressable
              style={styles.editBtn}
              onPress={() => {
                setName(me?.name ?? "");
                setEditing(true);
              }}
            >
              <Text style={styles.editText}>Edit Profile</Text>
              <Ionicons name="pencil-outline" size={16} color={colors.primaryDark} />
            </Pressable>
          </>
        )}

        <View style={styles.statsRow}>
          <Stat value={stats?.enrolled ?? 0} label="Enrolled" />
          <Stat value={stats?.completed ?? 0} label="Completed" />
          <Stat value={stats?.xp ?? 0} label="XP Points" />
        </View>
      </View>

      <View style={styles.menu}>
        <MenuRow icon="book-outline" title="My Courses" sub="Enrolled courses" onPress={() => router.push("/learning")} />
        <MenuRow icon="settings-outline" title="Settings" sub="Language & more" onPress={() => soon("Settings")} />
        <MenuRow icon="notifications-outline" title="Notifications" sub="Manage alerts & reminders" onPress={() => soon("Notifications")} />
        <MenuRow icon="shield-checkmark-outline" title="Privacy & Security" sub="Password and account security" onPress={() => soon("Privacy & Security")} />
        <MenuRow icon="help-circle-outline" title="Help & Support" sub="FAQs and contact support" onPress={() => soon("Help & Support")} />
        <MenuRow icon="document-text-outline" title="About LearnHub" sub={`Version ${version}`} onPress={() => {}} last />
      </View>

      <Pressable
        style={styles.logout}
        onPress={() => signOut()}
      >
        <Ionicons name="log-out-outline" size={20} color={colors.white} />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.sub}>{label}</Text>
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
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.row, !last && styles.rowBorder]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.sub}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingTop: 56, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: "800", color: colors.text },
  sub: { color: colors.muted, fontSize: 13 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 12,
    marginBottom: 16,
  },
  avatarBig: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: colors.white, fontWeight: "800", fontSize: 32 },
  name: { fontSize: 22, fontWeight: "800", color: colors.text },
  editBtn: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  editText: { color: colors.primaryDark, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: colors.text,
  },
  btn: { flex: 1, backgroundColor: colors.primary, borderRadius: 12, padding: 12, alignItems: "center" },
  btnText: { color: colors.white, fontWeight: "700" },
  btnGhost: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border },
  btnGhostText: { color: colors.text, fontWeight: "700" },
  statsRow: {
    flexDirection: "row",
    width: "100%",
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingTop: 12,
    marginTop: 6,
  },
  statValue: { fontSize: 18, fontWeight: "800", color: colors.text },
  menu: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontSize: 15, fontWeight: "600", color: colors.text },
  logout: {
    marginTop: 20,
    backgroundColor: colors.danger,
    borderRadius: 16,
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: { color: colors.white, fontSize: 17, fontWeight: "700" },
});
