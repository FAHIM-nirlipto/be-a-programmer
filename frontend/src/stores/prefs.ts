import { create } from "zustand";

export type Theme = "system" | "light" | "dark";
export type Lang = "en" | "bn";
export type TextSize = "s" | "m" | "l" | "xl";
export type Spacing = "normal" | "wide";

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
  /** Size and line spacing of lessons and guides. */
  textSize: TextSize;
  spacing: Spacing;
  /** Lesson without menus around it; ends when the learner leaves the lesson. */
  focus: boolean;
  setTheme: (t: Theme) => void;
  setLang: (l: Lang) => void;
  setMentorOpen: (open: boolean) => void;
  setTextSize: (s: TextSize) => void;
  setSpacing: (s: Spacing) => void;
  setFocus: (on: boolean) => void;
}

export const usePrefs = create<PrefsState>((set) => ({
  theme: read<Theme>("bap.theme", "system"),
  lang: read<Lang>("bap.lang", "en"),
  mentorOpen: false,
  textSize: read<TextSize>("bap.textSize", "m"),
  spacing: read<Spacing>("bap.spacing", "normal"),
  focus: false,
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
  setTextSize: (textSize) => {
    write("bap.textSize", textSize);
    set({ textSize });
  },
  setSpacing: (spacing) => {
    write("bap.spacing", spacing);
    set({ spacing });
  },
  setFocus: (focus) => set({ focus }),
}));
