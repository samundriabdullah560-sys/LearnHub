import { Text, View, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import { usePrefs } from "@/lib/prefs";
import { themedStyles } from "@/lib/theme";

// Profile photo agar ho to wo, warna naam ka pehla harf.
export function Avatar({
  url,
  name,
  size,
  style,
  fontSize,
}: {
  url?: string | null;
  name?: string | null;
  size: number;
  style?: StyleProp<ViewStyle>;
  fontSize?: number;
}) {
  const { colors } = usePrefs();
  const styles = avatarStyles(colors);
  const radius = size / 2;
  if (url) {
    return <Image source={{ uri: url }} style={[{ width: size, height: size, borderRadius: radius }, style]} contentFit="cover" />;
  }
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: radius }, style]}>
      <Text style={[styles.text, { fontSize: fontSize ?? size * 0.4 }]}>{(name ?? "S").charAt(0).toUpperCase()}</Text>
    </View>
  );
}

const avatarStyles = themedStyles((colors) => ({
  box: { backgroundColor: colors.primarySoft, alignItems: "center" as const, justifyContent: "center" as const },
  text: { color: colors.primaryDark, fontWeight: "800" as const },
}));
