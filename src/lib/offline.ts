import { Directory, File, Paths } from "expo-file-system";

// Course ki copy (title, lessons) phone ki document folder mein save hoti hai, taake internet ke bina bhi dikhe.
export type OfflineLesson = { title: string; durationMinutes: number };
export type OfflineCourse = {
  id: string;
  title: string;
  category: string;
  instructor: string;
  description: string;
  lessons: OfflineLesson[];
  savedAt: number;
};

const folder = new Directory(Paths.document, "offline-courses");

function fileFor(id: string) {
  return new File(folder, `${id}.json`);
}

export function isDownloaded(id: string) {
  return fileFor(id).exists;
}

export function saveOffline(course: OfflineCourse) {
  if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
  const file = fileFor(course.id);
  if (file.exists) file.delete();
  file.create();
  file.write(JSON.stringify(course));
}

export function removeOffline(id: string) {
  const file = fileFor(id);
  if (file.exists) file.delete();
}

export async function listOffline(): Promise<OfflineCourse[]> {
  if (!folder.exists) return [];
  const items = folder.list().filter((e): e is File => e instanceof File);
  const courses = await Promise.all(items.map(async (f) => JSON.parse(await f.text()) as OfflineCourse));
  return courses.sort((a, b) => b.savedAt - a.savedAt);
}
