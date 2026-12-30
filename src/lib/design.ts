import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";

export type IconName = ComponentProps<typeof Ionicons>["name"];

// Category tag ke colors (design ke mutabiq).
export function tagStyle(category: string) {
  const c = category.toLowerCase();
  if (c.includes("design")) return { bg: "#F3E8FF", fg: "#7E22CE" };
  if (c.includes("program")) return { bg: "#FEF9C3", fg: "#A16207" };
  if (c.includes("business")) return { bg: "#E0F2FE", fg: "#0369A1" };
  return { bg: "#E8F7EF", fg: "#15803D" };
}

export function categoryIcon(category: string): IconName {
  const c = category.toLowerCase();
  if (c.includes("design")) return "color-palette-outline";
  if (c.includes("business")) return "briefcase-outline";
  if (c.includes("program") || c.includes("develop")) return "code-slash-outline";
  return "school-outline";
}
