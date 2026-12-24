import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Blocks, Bot, Bug, ClipboardList, Clock, Compass, Kanban, Moon, Sun, type LucideIcon } from "lucide-react";
import { BugLab } from "@/components/home/BugLab";
import { AgentLab } from "@/components/labs/AgentLab";
import { ChainLab } from "@/components/labs/ChainLab";
import { Logo } from "@/components/layout/Logo";
import { PATH_GROUPS, inGroup, trackIcon, type PathGroup } from "@/components/roadmap/meta";
import { Button } from "@/components/ui/button";
import { ErrorState, Segmented, Skeleton, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/misc";
import { errorMessage } from "@/lib/api";
import { useT, type MessageKey } from "@/lib/i18n";
import { useTracks } from "@/lib/queries";
import { usePrefs } from "@/stores/prefs";

const STEPS: { id: string; stepKey: MessageKey; textKey: MessageKey }[] = [
  { id: "Learn", stepKey: "account.motto.learn", textKey: "account.landing.stepLearnText" },
  { id: "Code", stepKey: "account.motto.code", textKey: "account.landing.stepCodeText" },
  { id: "Break", stepKey: "account.motto.break", textKey: "account.landing.stepBreakText" },
  { id: "Build", stepKey: "account.motto.build", textKey: "account.landing.stepBuildText" },
  { id: "Become", stepKey: "account.motto.become", textKey: "account.landing.stepBecomeText" },
];

const NEW_PATHS: { id: string; icon: LucideIcon; titleKey: MessageKey; textKey: MessageKey; topicKeys: MessageKey[] }[] = [
  {
    id: "project-management",
    icon: Kanban,
    titleKey: "account.landing.projectTitle",
    textKey: "account.landing.projectText",
    topicKeys: ["account.landing.projectTopic1", "account.landing.projectTopic2", "account.landing.projectTopic3", "account.landing.projectTopic4"],
  },
  {
    id: "product-management",
    icon: Compass,
    titleKey: "account.landing.productTitle",
    textKey: "account.landing.productText",
    topicKeys: ["account.landing.productTopic1", "account.landing.productTopic2", "account.landing.productTopic3", "account.landing.productTopic4"],
  },
  {
    id: "business-analysis",
    icon: ClipboardList,
    titleKey: "account.landing.analysisTitle",
    textKey: "account.landing.analysisText",
    topicKeys: ["account.landing.analysisTopic1", "account.landing.analysisTopic2", "account.landing.analysisTopic3", "account.landing.analysisTopic4"],
  },
];

function LangToggle() {
  const { lang, setLang } = usePrefs();
  const t = useT();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "bn" ? "en" : "bn")}
      className="h-9 cursor-pointer rounded-lg px-2 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg"
      aria-label={lang === "bn" ? t("account.lang.switchToEn") : t("account.lang.switchToBn")}
    >
      {lang === "bn" ? "EN" : "বাংলা"}
    </button>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = usePrefs();
  const t = useT();
  const dark = theme === "dark" || (theme === "system" && document.documentElement.classList.contains("dark"));
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
      aria-label={dark ? t("account.theme.toLight") : t("account.theme.toDark")}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

function Paths() {
  const tracks = useTracks();
  const t = useT();
  const [group, setGroup] = useState<PathGroup>("all");
  if (tracks.isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-44" />
        ))}
      </div>
    );
  }
  if (tracks.isError) return <ErrorState message={errorMessage(tracks.error)} onRetry={() => tracks.refetch()} />;
  const all = tracks.data ?? [];
  const sum = (f: (x: (typeof all)[number]) => number) => all.reduce((n, x) => n + f(x), 0);
  return (
    <>
      <p className="max-w-2xl text-lg text-muted">
        {t("account.landing.pathsSummary", {
          paths: all.length,
          lessons: sum((x) => x.lessonCount),
          challenges: sum((x) => x.challengeCount),
          projects: sum((x) => x.projectCount),
          foundations: all.find((x) => x.id === "fundamentals")?.title ?? t("account.landing.foundations"),
        })}
      </p>
      <Segmented label={t("account.landing.filterPaths")} value={group} onChange={setGroup} options={PATH_GROUPS.map((g) => ({ value: g.value, label: t(g.labelKey) }))} className="mb-6 mt-6" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {all
          .filter((tr) => inGroup(tr.id, group))
          .map((tr) => {
            const Icon = trackIcon(tr.icon);
            return (
              <li key={tr.id} className="flex min-w-0 flex-col rounded-2xl p-5" style={{ backgroundColor: `color-mix(in srgb, ${tr.color} 13%, var(--surface))` }}>
                <Icon className="size-7" style={{ color: `color-mix(in srgb, ${tr.color} 72%, var(--fg))` }} aria-hidden />
                <h3 className="mt-3 text-xl font-bold leading-tight">{tr.title}</h3>
                <p className="mb-5 mt-1.5 text-sm leading-relaxed text-fg/80">{tr.tagline}</p>
                <p className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg/80">
                  <span>{t("account.landing.lessonCount", { n: tr.lessonCount })}</span>
                  <span>{t("account.landing.challengeCount", { n: tr.challengeCount })}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden /> {t("account.landing.aboutHours", { n: tr.estimatedHours })}
                  </span>
                </p>
              </li>
            );
          })}
      </ul>
    </>
  );
}

function TryIt() {
  const t = useT();
  return (
    <Tabs defaultValue="chain" className="min-w-0 rounded-3xl border border-border bg-bg p-4 text-fg shadow-2xl sm:p-5">
      <TabsList className="mb-4 flex w-full [&>button]:flex-1 [&>button]:justify-center [&>button]:px-2">
        <TabsTrigger value="chain">
          <Blocks /> {t("account.landing.tabChain")}
        </TabsTrigger>
        <TabsTrigger value="agent">
          <Bot /> {t("account.landing.tabAgent")}
        </TabsTrigger>
        <TabsTrigger value="bug">
          <Bug /> {t("account.landing.tabBug")}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="chain">
        <p className="mb-3 text-sm font-semibold">{t("account.landing.chainPrompt")}</p>
        <ChainLab compact />
      </TabsContent>
      <TabsContent value="agent">
        <p className="mb-3 text-sm font-semibold">{t("account.landing.agentPrompt")}</p>
        <AgentLab compact />
      </TabsContent>
      <TabsContent value="bug">
        <BugLab />
      </TabsContent>
    </Tabs>
  );
}

export default function LandingPage() {
  const t = useT();
  const tracks = useTracks();
  const [heroBefore, heroAfter] = t("account.landing.heroTitle").split("{word}");
  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <Link to="/" aria-label={t("account.landing.homeAria")}>
            <Logo className="[&>span:last-child]:hidden min-[420px]:[&>span:last-child]:inline" />
          </Link>
          <nav className="ml-auto flex items-center gap-1 sm:gap-2" aria-label={t("account.landing.navAria")}>
            <a href="#paths" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-fg md:inline">
              {t("account.landing.navPaths")}
            </a>
            <Link to="/coverage" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-fg md:inline">
              {t("account.landing.navCoverage")}
            </Link>
            <LangToggle />
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">{t("account.landing.signIn")}</Link>
            </Button>
            <Button asChild variant="accent" size="sm">
              <Link to="/register">{t("account.landing.startFree")}</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-brand text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_1fr]">
            <div className="min-w-0">
              <h1 className="font-display text-[2.75rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-[4.5rem]">
                {heroBefore}<span className="text-spark">{t("account.landing.heroTitleWord")}</span>{heroAfter}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">
                {t("account.landing.heroText")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-spark text-[#12142a] hover:bg-spark/90">
                  <Link to="/register">
                    {t("account.landing.startFree")} <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/15">
                  <Link to="/login">{t("account.landing.useDemo")}</Link>
                </Button>
              </div>
              <p className="mt-8 max-w-md text-sm leading-relaxed text-white/75">{t("account.landing.tryHint")}</p>
            </div>
            <TryIt />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="new-title">
          <h2 id="new-title" className="max-w-2xl text-3xl font-bold sm:text-4xl">
            {t("account.landing.newTitle")}
          </h2>
          <div className="mt-10 grid gap-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
            {NEW_PATHS.map((p) => (
              <article key={p.id} className="min-w-0 md:px-7 md:first:pl-0 md:last:pr-0">
                <h3 className="flex items-center gap-3 text-2xl font-bold">
                  <p.icon className="size-7 text-accent-strong" aria-hidden /> {tracks.data?.find((x) => x.id === p.id)?.title ?? t(p.titleKey)}
                </h3>
                <p className="mt-3 leading-relaxed text-muted">{t(p.textKey)}</p>
                <ul className="mt-5 divide-y divide-border border-y border-border">
                  {p.topicKeys.map((x) => (
                    <li key={x} className="py-2.5 text-[15px] font-medium">
                      {t(x)}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="paths" className="scroll-mt-16 border-t border-border bg-surface/60 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="mb-3 text-3xl font-bold sm:text-4xl">{t("account.landing.pathsTitle")}</h2>
            <Paths />
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">{t("account.landing.stepsTitle")}</h2>
            <p className="mt-4 leading-relaxed text-muted">
              {t("account.landing.stepsText")}
            </p>
          </div>
          <ol className="divide-y divide-border border-y border-border">
            {STEPS.map((p) => (
              <li key={p.id} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:gap-4">
                <h3 className="text-xl font-bold">{t(p.stepKey)}</h3>
                <p className="leading-relaxed text-muted">{t(p.textKey)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-brand text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">{t("account.landing.ctaTitle")}</h2>
              <p className="mt-2 max-w-xl text-white/85">{t("account.landing.ctaText")}</p>
            </div>
            <Button asChild size="lg" className="bg-spark text-[#12142a] hover:bg-spark/90">
              <Link to="/register">
                {t("account.landing.startFree")} <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-muted sm:px-6">
          <Logo />
          <p>{t("account.landing.footerText")}</p>
          <Link to="/coverage" className="hover:text-fg">
            {t("account.landing.footerCoverage")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
