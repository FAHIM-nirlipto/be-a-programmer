import { create } from "zustand";

export type Theme = "system" | "light" | "dark";
export type Lang = "en" | "bn";

function read<T extends string>(key: string, fallback: T): T {
  try {
    return (localStorage.getItem(key) as T | null) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", !!dark);
}

interface PrefsState {
  theme: Theme;
  lang: Lang;
  /** Mentor drawer open state (it follows the learner across pages). */
  mentorOpen: boolean;
  setTheme: (t: Theme) => void;
  setLang: (l: Lang) => void;
  setMentorOpen: (open: boolean) => void;
}

export const usePrefs = create<PrefsState>((set) => ({
  theme: read<Theme>("bap.theme", "system"),
  lang: read<Lang>("bap.lang", "en"),
  mentorOpen: false,
  setTheme: (theme) => {
    write("bap.theme", theme);
    applyTheme(theme);
    set({ theme });
  },
  setLang: (lang) => {
    write("bap.lang", lang);
    document.documentElement.lang = lang;
    set({ lang });
  },
  setMentorOpen: (mentorOpen) => set({ mentorOpen }),
}));
