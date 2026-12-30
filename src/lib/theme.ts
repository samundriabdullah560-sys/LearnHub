export const colors = {
  primary: "#1FA35B",
  primaryDark: "#17834A",
  primarySoft: "#E8F7EF",
  text: "#14213D",
  muted: "#6B7280",
  border: "#E5E7EB",
  bg: "#F5F9F6",
  white: "#FFFFFF",
  danger: "#E5484D",
  dark: "#0B1220",
};

// course cards ke liye: 4.5h
export function formatHours(minutes: number) {
  return `${(minutes / 60).toFixed(1)}h`;
}

// stats ke liye: 12h 40m
export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function percent(done: number, total: number) {
  return total > 0 ? Math.round((done / total) * 100) : 0;
}
