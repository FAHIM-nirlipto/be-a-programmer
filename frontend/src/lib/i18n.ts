import { usePrefs } from "@/stores/prefs";
import { account } from "./i18n/account";
import { dashboard } from "./i18n/dashboard";
import { exams } from "./i18n/exams";
import { grow } from "./i18n/grow";
import { labs } from "./i18n/labs";
import { learn } from "./i18n/learn";
import { practice } from "./i18n/practice";
import { projects } from "./i18n/projects";
import { reader } from "./i18n/reader";
import { shell } from "./i18n/shell";

/**
 * UI strings in English and Bangla. Lesson CONTENT is translated per lesson (curriculum/*.bn.md); these are the
 * interface labels. Missing Bangla keys fall back to English, so adding a key in `en` is always safe.
 *
 * The texts of each area of the app live in their own file under `i18n/` (dashboard, learn, practice, projects,
 * grow, account, reader, shell); this file holds the oldest shared keys and merges everything.
 * Placeholders: `t("planner.daysLeft", { n: 3 })` fills `{n}` in "{n} days left".
 */
const core = {
  "nav.dashboard": "Dashboard",
  "nav.roadmaps": "Roadmaps",
  "nav.learn": "Learn",
  "nav.challenges": "Challenges",
  "nav.debugLab": "Debugging Lab",
  "nav.playground": "Code Playground",
  "nav.labs": "Live Labs",
  "nav.projects": "Projects",
  "nav.mentor": "AI Mentor",
  "nav.interview": "Interview Prep",
  "nav.library": "Resource Library",
  "nav.planner": "Planner",
  "nav.portfolio": "My Portfolio",
  "nav.settings": "Settings",
  "nav.admin": "Admin",
  "nav.signOut": "Sign out",
  "nav.groupLearn": "Learn",
  "nav.groupPractice": "Practice",
  "nav.groupGrow": "Grow",
  "common.continue": "Continue",
  "common.start": "Start",
  "common.next": "Next",
  "common.back": "Back",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.run": "Run",
  "common.reset": "Reset",
  "common.copy": "Copy",
  "common.copied": "Copied",
  "common.submit": "Submit",
  "common.minutes": "min",
  "common.loading": "Loading...",
  "common.askMentor": "Ask the mentor",
  "common.search": "Search lessons, challenges, guides...",
  "lesson.objectives": "What you will learn",
  "lesson.exercise": "Interactive exercise",
  "lesson.quiz": "Knowledge check",
  "lesson.practice": "Practice challenges",
  "lesson.next": "Next lesson",
  "lesson.completed": "Lesson completed",
  "lesson.notTranslated": "This lesson is not translated into Bangla yet - showing English.",
  "dashboard.welcome": "Welcome back",
  "dashboard.todayMission": "Today's missions",
  "dashboard.continue": "Continue learning",
  "dashboard.recommended": "Recommended next step",
  "dashboard.streak": "day streak",
  "run.verified": "Verified execution",
  "run.unavailable": "Runtime not available",
} as const;

const en = {
  ...core,
  ...shell.en,
  ...dashboard.en,
  ...learn.en,
  ...practice.en,
  ...projects.en,
  ...grow.en,
  ...account.en,
  ...reader.en,
  ...labs.en,
  ...exams.en,
} as const;

export type MessageKey = keyof typeof en;
export type MessageVars = Record<string, string | number>;

const coreBn: Partial<Record<keyof typeof core, string>> = {
  "nav.dashboard": "ড্যাশবোর্ড",
  "nav.roadmaps": "রোডম্যাপ",
  "nav.learn": "শিখুন",
  "nav.challenges": "চ্যালেঞ্জ",
  "nav.debugLab": "ডিবাগিং ল্যাব",
  "nav.playground": "কোড প্লেগ্রাউন্ড",
  "nav.labs": "লাইভ ল্যাব",
  "nav.projects": "প্রজেক্ট",
  "nav.mentor": "এআই মেন্টর",
  "nav.interview": "ইন্টারভিউ প্রস্তুতি",
  "nav.library": "রিসোর্স লাইব্রেরি",
  "nav.planner": "পরিকল্পনা",
  "nav.portfolio": "আমার পোর্টফোলিও",
  "nav.settings": "সেটিংস",
  "nav.admin": "অ্যাডমিন",
  "nav.signOut": "সাইন আউট",
  "nav.groupLearn": "শিখুন",
  "nav.groupPractice": "অনুশীলন",
  "nav.groupGrow": "এগিয়ে যান",
  "common.continue": "চালিয়ে যান",
  "common.start": "শুরু করুন",
  "common.next": "পরবর্তী",
  "common.back": "পেছনে",
  "common.save": "সংরক্ষণ",
  "common.cancel": "বাতিল",
  "common.run": "রান",
  "common.reset": "রিসেট",
  "common.copy": "কপি",
  "common.copied": "কপি হয়েছে",
  "common.submit": "জমা দিন",
  "common.minutes": "মিনিট",
  "common.loading": "লোড হচ্ছে...",
  "common.askMentor": "মেন্টরকে জিজ্ঞেস করুন",
  "common.search": "লেসন, চ্যালেঞ্জ, গাইড খুঁজুন...",
  "lesson.objectives": "আপনি যা শিখবেন",
  "lesson.exercise": "ইন্টারঅ্যাকটিভ অনুশীলন",
  "lesson.quiz": "জ্ঞান যাচাই",
  "lesson.practice": "অনুশীলনের চ্যালেঞ্জ",
  "lesson.next": "পরবর্তী লেসন",
  "lesson.completed": "লেসন সম্পন্ন",
  "lesson.notTranslated": "এই লেসনটি এখনো বাংলায় অনুবাদ করা হয়নি - ইংরেজি দেখানো হচ্ছে।",
  "dashboard.welcome": "আবার স্বাগতম",
  "dashboard.todayMission": "আজকের মিশন",
  "dashboard.continue": "শেখা চালিয়ে যান",
  "dashboard.recommended": "পরবর্তী ধাপ",
  "dashboard.streak": "দিনের স্ট্রিক",
  "run.verified": "যাচাইকৃত রান",
  "run.unavailable": "রানটাইম পাওয়া যায়নি",
};

const bn: Partial<Record<MessageKey, string>> = {
  ...coreBn,
  ...shell.bn,
  ...dashboard.bn,
  ...learn.bn,
  ...practice.bn,
  ...projects.bn,
  ...grow.bn,
  ...account.bn,
  ...reader.bn,
  ...labs.bn,
  ...exams.bn,
};

export function translate(lang: "en" | "bn", key: MessageKey, vars?: MessageVars): string {
  const text: string = (lang === "bn" ? bn[key] : undefined) ?? en[key];
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

export type Translator = (key: MessageKey, vars?: MessageVars) => string;

/** Hook: `const t = useT(); t("nav.dashboard")`. */
export function useT(): Translator {
  const lang = usePrefs((s) => s.lang);
  return (key, vars) => translate(lang, key, vars);
}

/** Outside React (helpers, constants built per call): `tr("common.save")` reads the current language. */
export function tr(key: MessageKey, vars?: MessageVars): string {
  return translate(usePrefs.getState().lang, key, vars);
}

/** Every key that has no Bangla text yet (used by the i18n test). */
export function missingBangla(): string[] {
  return (Object.keys(en) as MessageKey[]).filter((k) => !bn[k]);
}