import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import { colors } from "@/lib/theme";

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

const styles = StyleSheet.create({
  box: { backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  text: { color: colors.primaryDark, fontWeight: "800" },
});
