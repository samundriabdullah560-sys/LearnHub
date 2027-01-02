export const lightColors = {
  primary: "#1FA35B",
  primaryDark: "#17834A",
  primarySoft: "#E8F7EF",
  text: "#14213D",
  muted: "#6B7280",
  border: "#E5E7EB",
  bg: "#F5F9F6",
  // Card / surface ka rang.
  white: "#FFFFFF",
  // Primary button par text ka rang.
  onPrimary: "#FFFFFF",
  danger: "#E5484D",
  dark: "#0B1220",
};

export type Palette = { [K in keyof typeof lightColors]: string };

export const darkColors: Palette = {
  primary: "#2BB673",
  primaryDark: "#6EE7B0",
  primarySoft: "#14332A",
  text: "#E6EDF5",
  muted: "#94A3B8",
  border: "#263142",
  bg: "#0B1220",
  white: "#151E2D",
  onPrimary: "#FFFFFF",
  danger: "#F87171",
  dark: "#050A14",
};

// Styles ko palette ke hisaab se banata hai aur ek palette ke liye dobara nahi banata.
export function themedStyles<T>(make: (colors: Palette) => T) {
  const cache = new Map<Palette, T>();
  return (colors: Palette): T => {
    let styles = cache.get(colors);
    if (!styles) {
      styles = make(colors);
      cache.set(colors, styles);
    }
    return styles;
  };
}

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
