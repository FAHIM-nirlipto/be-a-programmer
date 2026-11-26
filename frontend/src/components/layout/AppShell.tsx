import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Bot,
  BookOpen,
  Briefcase,
  Bug,
  CalendarDays,
  ChevronDown,
  Code2,
  Flame,
  FolderKanban,
  LayoutDashboard,
  Library,
  LogOut,
  Map,
  Menu,
  Moon,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Swords,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { MentorDrawer } from "@/components/mentor/MentorDrawer";
import { useStudyReminder } from "@/components/planner/reminder";
import { http } from "@/lib/api";
import { useT, type MessageKey } from "@/lib/i18n";
import { useMe } from "@/lib/queries";
import type { Dashboard, SearchHit } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/stores/auth";
import { usePrefs } from "@/stores/prefs";

interface NavItem {
  to: string;
  key: MessageKey;
  icon: typeof LayoutDashboard;
  /** Hidden for absolute beginners until they ask for "All tools" - keeps the first weeks calm. */
  advanced?: boolean;
  admin?: boolean;
}

const GROUPS: { key: MessageKey; items: NavItem[] }[] = [
  {
    key: "nav.groupLearn",
    items: [
      { to: "/dashboard", key: "nav.dashboard", icon: LayoutDashboard },
      { to: "/roadmaps", key: "nav.roadmaps", icon: Map },
      { to: "/learn", key: "nav.learn", icon: BookOpen },
      { to: "/mentor", key: "nav.mentor", icon: Bot },
    ],
  },
  {
    key: "nav.groupPractice",
    items: [
      { to: "/challenges", key: "nav.challenges", icon: Swords },
      { to: "/playground", key: "nav.playground", icon: Code2 },
      { to: "/debug-lab", key: "nav.debugLab", icon: Bug, advanced: true },
      { to: "/projects", key: "nav.projects", icon: FolderKanban },
    ],
  },
  {
    key: "nav.groupGrow",
    items: [
      { to: "/planner", key: "nav.planner", icon: CalendarDays },
      { to: "/interview", key: "nav.interview", icon: Briefcase, advanced: true },
      { to: "/library", key: "nav.library", icon: Library },
      { to: "/portfolio", key: "nav.portfolio", icon: User },
      { to: "/settings", key: "nav.settings", icon: Settings },
      { to: "/admin", key: "nav.admin", icon: Shield, admin: true },
    ],
  },
];

function useShowAll() {
  const [all, setAll] = useState(() => {
    try {
      return localStorage.getItem("bap.navAll") === "1";
    } catch {
      return false;
    }
  });
  const toggle = () => {
    setAll((v) => {
      try {
        localStorage.setItem("bap.navAll", v ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !v;
    });
  };
  return [all, toggle] as const;
}

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT();
  const me = useMe();
  const user = useAuth((s) => s.user);
  const [showAll, toggleAll] = useShowAll();
  const beginner = me.data?.profile.experienceLevel === "NONE";
  let hiddenCount = 0;
  return (
    <nav aria-label="Main" className="flex flex-col gap-5 px-3 py-4">
      {GROUPS.map((g) => (
        <div key={g.key}>
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t(g.key)}</p>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              if (item.admin && user?.role !== "ADMIN") return null;
              if (item.advanced && beginner && !showAll) {
                hiddenCount++;
                return null;
              }
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium transition-colors",
                        isActive ? "bg-accent-soft text-accent-strong" : "text-muted hover:bg-surface-2 hover:text-fg",
                      )
                    }
                  >
                    <Icon className="size-[18px]" aria-hidden />
                    {t(item.key)}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {beginner && (
        <button
          type="button"
          onClick={toggleAll}
          className="mx-3 flex cursor-pointer items-center gap-1 text-xs font-medium text-muted hover:text-fg"
        >
          <ChevronDown className={cn("size-3.5 transition-transform", showAll && "rotate-180")} />
          {showAll ? "Show fewer tools" : `Show all tools (${hiddenCount} more)`}
        </button>
      )}
    </nav>
  );
}

function GlobalSearch() {
  const t = useT();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const box = useRef<HTMLDivElement>(null);
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setDebounced(q.trim()), 250);
    return () => clearTimeout(id);
  }, [q]);
  const results = useQuery({
    queryKey: ["search", debounced],
    queryFn: () => http.get<SearchHit[]>("/search", { q: debounced }),
    enabled: debounced.length >= 2,
  });
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div ref={box} className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={t("common.search")}
        aria-label="Search"
        className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm placeholder:text-muted focus-visible:outline-2 focus-visible:outline-ring"
      />
      {open && debounced.length >= 2 && (
        <div className="absolute left-0 right-0 top-12 z-50 max-h-96 overflow-auto rounded-xl border border-border bg-surface p-1 shadow-xl">
          {results.isLoading && <p className="p-3 text-sm text-muted">Searching...</p>}
          {results.data?.length === 0 && <p className="p-3 text-sm text-muted">No matches for “{debounced}”.</p>}
          {results.data?.map((h) => (
            <button
              key={h.type + h.id}
              type="button"
              onClick={() => {
                navigate(h.link);
                setOpen(false);
                setQ("");
              }}
              className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-left hover:bg-surface-2"
            >
              <span className="mt-0.5 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                {h.type.toLowerCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{h.title}</span>
                <span className="block truncate text-xs text-muted">{h.context}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function StatChips() {
  const token = useAuth((s) => s.token);
  const dash = useQuery({ queryKey: ["dashboard"], queryFn: () => http.get<Dashboard>("/dashboard"), enabled: !!token, staleTime: 30_000 });
  if (!dash.data) return null;
  const s = dash.data.stats;
  return (
    <Link to="/portfolio" className="hidden items-center gap-2 sm:flex" aria-label="Your XP and streak">
      <span className="inline-flex items-center gap-1 rounded-full bg-lime-soft px-2.5 py-1 text-xs font-semibold text-lime">
        <Sparkles className="size-3.5" /> {s.totalXp} XP
      </span>
      <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning">
        <Flame className="size-3.5" /> {s.currentStreak}
      </span>
    </Link>
  );
}

function TopBarControls() {
  const { theme, setTheme, lang, setLang } = usePrefs();
  const dark = theme === "dark" || (theme === "system" && document.documentElement.classList.contains("dark"));
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => setLang(lang === "en" ? "bn" : "en")}
        className="h-9 cursor-pointer rounded-lg px-2.5 text-xs font-semibold text-muted hover:bg-surface-2 hover:text-fg"
        aria-label="Switch explanation language"
        title="English / বাংলা"
      >
        {lang === "en" ? "বাংলা" : "EN"}
      </button>
      <button
        type="button"
        onClick={() => setTheme(dark ? "light" : "dark")}
        className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </button>
    </div>
  );
}

export function AppShell({ children }: { children?: ReactNode }) {
  const t = useT();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAuth((s) => s.user);
  const clear = useAuth((s) => s.clear);
  const navigate = useNavigate();
  const location = useLocation();
  const setMentorOpen = usePrefs((s) => s.setMentorOpen);
  useEffect(() => setMobileOpen(false), [location.pathname]);
  useStudyReminder(); // daily study reminder fires on any signed-in page while a tab is open
  const signOut = () => {
    clear();
    navigate("/");
  };
  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        Skip to content
      </a>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
        <Link to="/dashboard" className="flex h-16 items-center px-6">
          <Logo />
        </Link>
        <div className="flex-1 overflow-y-auto">
          <SideNav />
        </div>
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-xl px-3 py-2">
            <span className="grid size-8 place-items-center rounded-full bg-gradient-brand text-xs font-bold text-white">
              {(user?.displayName ?? "?").slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{user?.displayName}</span>
              <span className="block truncate text-xs text-muted">@{user?.username}</span>
            </span>
            <button type="button" onClick={signOut} className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label={t("nav.signOut")}>
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-surface">
            <div className="flex h-16 items-center justify-between px-5">
              <Logo />
              <button type="button" onClick={() => setMobileOpen(false)} className="cursor-pointer rounded-lg p-2 hover:bg-surface-2" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <SideNav onNavigate={() => setMobileOpen(false)} />
            <button type="button" onClick={signOut} className="m-4 mt-auto flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-surface-2">
              <LogOut className="size-4" /> {t("nav.signOut")}
            </button>
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-bg/85 px-4 backdrop-blur sm:px-6">
          <button type="button" onClick={() => setMobileOpen(true)} className="cursor-pointer rounded-lg p-2 hover:bg-surface-2 lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <Link to="/dashboard" className="lg:hidden">
            <Logo className="[&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
          </Link>
          <div className="hidden flex-1 md:block">
            <GlobalSearch />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <StatChips />
            <TopBarControls />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          {children ?? <Outlet />}
        </main>
      </div>

      {/* Mentor is one click away from every page */}
      <button
        type="button"
        onClick={() => setMentorOpen(true)}
        className="glow fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-brand px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03]"
        aria-label={t("common.askMentor")}
      >
        <Bot className="size-5" /> <span className="hidden sm:inline">{t("common.askMentor")}</span>
      </button>
      <MentorDrawer />
    </div>
  );
}
