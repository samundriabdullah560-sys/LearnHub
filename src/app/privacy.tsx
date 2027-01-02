import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";

type Item = { icon: keyof typeof Ionicons.glyphMap; title: string; body: string };

const DATA_WE_STORE: Item[] = [
  {
    icon: "person-outline",
    title: "Account information",
    body: "Your name, email address and profile photo (optional). These are stored in the LearnHub cloud backend (Convex).",
  },
  {
    icon: "stats-chart-outline",
    title: "Learning progress",
    body: "Which lessons and courses you have enrolled in or completed, used to show your progress and stats.",
  },
  {
    icon: "download-outline",
    title: "Offline downloads",
    body: "Lessons you download are saved only on your device, so they work without internet.",
  },
];

const SECURITY: Item[] = [
  {
    icon: "lock-closed-outline",
    title: "Passwords are protected",
    body: "Passwords are never stored as plain text. They are saved in a hashed form by the authentication system.",
  },
  {
    icon: "key-outline",
    title: "Secure sign-in session",
    body: "Your login session is kept in the secure storage of your phone, so you stay signed in without saving your password in the app.",
  },
  {
    icon: "mail-outline",
    title: "Email verification codes",
    body: "Password reset and password set codes are 6 digits, valid for 10 minutes, and are locked after 5 wrong attempts.",
  },
  {
    icon: "logo-google",
    title: "Google sign-in",
    body: "If you sign in with Google, we do not see your Google password. Google confirms your identity and email address.",
  },
];

const SHARING: Item[] = [
  {
    icon: "share-social-outline",
    title: "We do not sell your data",
    body: "LearnHub does not sell your personal information or share it for advertising.",
  },
  {
    icon: "cloud-outline",
    title: "Service providers",
    body: "Convex hosts our backend and database. Google handles Google sign-in. Resend sends verification emails to your address.",
  },
];

const YOUR_CONTROL: Item[] = [
  {
    icon: "create-outline",
    title: "Change your password",
    body: "Use Forgot Password on the login screen to get a code by email and set a new password.",
  },
  {
    icon: "log-out-outline",
    title: "Sign out",
    body: "Use Logout on the Profile tab to end your session on this device.",
  },
  {
    icon: "trash-outline",
    title: "Delete your account",
    body: "Account deletion is not available in the app yet.",
  },
];

export default function Privacy() {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Privacy & Security</Text>
        <View style={styles.backBtn} />
      </View>

      <Text style={styles.intro}>
        This page explains what information LearnHub keeps, how your account is protected, and what you can control.
      </Text>

      <Block title="What we store" items={DATA_WE_STORE} styles={styles} colors={colors} />
      <Block title="How your account is protected" items={SECURITY} styles={styles} colors={colors} />
      <Block title="Sharing" items={SHARING} styles={styles} colors={colors} />
      <Block title="Your control" items={YOUR_CONTROL} styles={styles} colors={colors} />

      <Text style={styles.note}>Last updated: January 2027. Keep your password private and do not share your verification codes with anyone.</Text>
    </ScrollView>
  );
}

function Block({
  title,
  items,
  styles,
  colors,
}: {
  title: string;
  items: Item[];
  styles: ReturnType<typeof makeStyles>;
  colors: ReturnType<typeof usePrefs>["colors"];
}) {
  return (
    <>
      <Text style={styles.section}>{title}</Text>
      <View style={styles.card}>
        {items.map((item, index) => (
          <View key={item.title} style={[styles.row, index < items.length - 1 && styles.rowBorder]}>
            <View style={styles.rowIcon}>
              <Ionicons name={item.icon} size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              <Text style={styles.rowBody}>{item.body}</Text>
            </View>
          </View>
        ))}
      </View>
    </>
  );
}

const makeStyles = themedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 18, paddingTop: 58, paddingBottom: 28 },
    topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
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
    intro: { color: colors.muted, fontSize: 14, lineHeight: 20, marginBottom: 4 },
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
    row: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14 },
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
    rowBody: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 18 },
    note: { color: colors.muted, fontSize: 12, marginTop: 18, textAlign: "center", lineHeight: 17 },
  }),
);
