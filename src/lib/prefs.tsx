import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import * as SecureStore from "expo-secure-store";
import { darkColors, lightColors, type Palette } from "@/lib/theme";
import { translate, type Lang } from "@/lib/i18n";

// Dark mode aur zabaan phone par save hoti hain, taake app dobara kholne par wahi rahe.
const DARK_KEY = "pref.darkMode";
const LANG_KEY = "pref.language";

type Prefs = {
  dark: boolean;
  lang: Lang;
  colors: Palette;
  setDark: (value: boolean) => void;
  setLang: (value: Lang) => void;
  t: (key: string) => string;
};

const PrefsContext = createContext<Prefs | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [dark, setDarkState] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([SecureStore.getItemAsync(DARK_KEY), SecureStore.getItemAsync(LANG_KEY)])
      .then(([savedDark, savedLang]) => {
        if (savedDark !== null) setDarkState(savedDark === "1");
        if (savedLang === "en" || savedLang === "ur") setLangState(savedLang);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const setDark = useCallback((value: boolean) => {
    setDarkState(value);
    SecureStore.setItemAsync(DARK_KEY, value ? "1" : "0").catch(() => {});
  }, []);

  const setLang = useCallback((value: Lang) => {
    setLangState(value);
    SecureStore.setItemAsync(LANG_KEY, value).catch(() => {});
  }, []);

  const value = useMemo<Prefs>(
    () => ({
      dark,
      lang,
      colors: dark ? darkColors : lightColors,
      setDark,
      setLang,
      t: (key: string) => translate(lang, key),
    }),
    [dark, lang, setDark, setLang],
  );

  // Saved pref load hone tak kuch na dikhayein, taake light se dark ka flash na ho.
  if (!loaded) return <View style={{ flex: 1, backgroundColor: lightColors.bg }} />;

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): Prefs {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs PrefsProvider ke andar hona chahiye.");
  return ctx;
}
