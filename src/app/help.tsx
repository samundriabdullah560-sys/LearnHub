import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { themedStyles } from "@/lib/theme";
import { usePrefs } from "@/lib/prefs";

const FAQS: { q: string; a: string }[] = [
  {
    q: "I did not receive the password code by email.",
    a: "Check your Spam or Promotions folder first. Codes are valid for 10 minutes, so request a new one if it has expired. Make sure you typed the email you used to create your account.",
  },
  {
    q: "I signed in with Google. How do I log in with email and password?",
    a: "After your first Google sign-in you are asked to set a password. Set it once, and then you can log in with your email and that password.",
  },
  {
    q: "I forgot my password.",
    a: "On the login screen tap Forgot Password, enter your email, and enter the 6 digit code we send you. Then set a new password.",
  },
  {
    q: "How do I download a lesson to use offline?",
    a: "Open a course and download the lessons you want. They are saved on your phone and can be opened from the Downloads tab without internet.",
  },
  {
    q: "How do I change the language or turn on dark mode?",
    a: "Go to Profile, then Settings. You can switch between English and Urdu and turn dark mode on or off there.",
  },
  {
    q: "How do I change my name or profile photo?",
    a: "Go to Profile and tap Edit Profile. You can update your name and choose a new profile photo.",
  },
  {
    q: "How do I log out?",
    a: "Go to Profile and tap Logout at the bottom of the screen.",
  },
];

export default function Help() {
  const { colors } = usePrefs();
  const styles = makeStyles(colors);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Help & Support</Text>
        <View style={styles.backBtn} />
      </View>

      <Text style={styles.intro}>Find quick answers below. If your question is not here, contact support.</Text>

      <Text style={styles.section}>Frequently asked questions</Text>
      <View style={styles.card}>
        {FAQS.map((item, index) => (
          <View key={item.q} style={[styles.item, index < FAQS.length - 1 && styles.itemBorder]}>
            <View style={styles.qRow}>
              <Ionicons name="help-circle-outline" size={20} color={colors.primary} />
              <Text style={styles.question}>{item.q}</Text>
            </View>
            <Text style={styles.answer}>{item.a}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.section}>Contact support</Text>
      <View style={styles.card}>
        <View style={styles.contactRow}>
          <View style={styles.rowIcon}>
            <Ionicons name="mail-outline" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowTitle}>Email support</Text>
            <Text style={styles.rowBody}>Support email address will be shown here once it is set up.</Text>
          </View>
        </View>
      </View>

      <Text style={styles.note}>Never share your password or verification codes with anyone, including support staff.</Text>
    </ScrollView>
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
    item: { padding: 14 },
    itemBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
    qRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
    question: { flex: 1, fontSize: 15, fontWeight: "700", color: colors.text },
    answer: { fontSize: 13, color: colors.muted, marginTop: 8, lineHeight: 18, marginLeft: 30 },
    contactRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14 },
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
