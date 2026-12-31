import * as ImagePicker from "expo-image-picker";

// Gallery se photo chun kar Convex storage par upload karta hai aur profile mein save karta hai.
export async function pickAndUploadAvatar(
  generateUploadUrl: () => Promise<string>,
  saveAvatar: (storageId: string) => Promise<unknown>,
) {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error("Photos ki permission dein taake photo chun sakein.");

  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (res.canceled || !res.assets[0]) return;

  const blob = await (await fetch(res.assets[0].uri)).blob();
  const uploadUrl = await generateUploadUrl();
  const up = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": res.assets[0].mimeType ?? blob.type ?? "image/jpeg" },
    body: blob,
  });
  if (!up.ok) throw new Error("Photo upload nahi ho saki.");
  const { storageId } = (await up.json()) as { storageId: string };
  await saveAvatar(storageId);
}
