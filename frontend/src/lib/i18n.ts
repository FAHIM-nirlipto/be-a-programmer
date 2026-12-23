import { usePrefs } from "@/stores/prefs";

/**
 * UI strings in English and Bangla. Lesson CONTENT is translated per lesson (curriculum/*.bn.md); these are the
 * interface labels. Missing Bangla keys fall back to English, so adding a key in `en` is always safe.
 */
const en = {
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

export type MessageKey = keyof typeof en;

const bn: Partial<Record<MessageKey, string>> = {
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
  "dashboard.streak": "দিনের ধারাবাহিকতা",
  "run.verified": "যাচাইকৃত রান",
  "run.unavailable": "রানটাইম পাওয়া যায়নি",
};

export function translate(lang: "en" | "bn", key: MessageKey): string {
  return (lang === "bn" ? bn[key] : undefined) ?? en[key];
}

/** Hook: `const t = useT(); t("nav.dashboard")`. */
export function useT() {
  const lang = usePrefs((s) => s.lang);
  return (key: MessageKey) => translate(lang, key);
}
