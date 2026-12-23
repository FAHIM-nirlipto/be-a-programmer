import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Blocks, Bot, Bug, Clock, Moon, Sun } from "lucide-react";
import { BugLab } from "@/components/home/BugLab";
import { AgentLab } from "@/components/labs/AgentLab";
import { ChainLab } from "@/components/labs/ChainLab";
import { Logo } from "@/components/layout/Logo";
import { PATH_GROUPS, inGroup, trackIcon, type PathGroup } from "@/components/roadmap/meta";
import { Button } from "@/components/ui/button";
import { ErrorState, Segmented, Skeleton, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/misc";
import { errorMessage } from "@/lib/api";
import { useTracks } from "@/lib/queries";
import { usePrefs } from "@/stores/prefs";

const STEPS = [
  { step: "Learn", text: "A short lesson in plain English, some also in বাংলা. The reason comes before the rule." },
  { step: "Code", text: "Every lesson ends with something to write or solve. Your Java, Python, JavaScript and SQL really run." },
  { step: "Break", text: "Read real errors in the Debugging Lab and find the cause before you change a line." },
  { step: "Build", text: "Projects with requirements, milestones and a review checklist, like work." },
  { step: "Become", text: "Explain it in interview practice and export a portfolio of what you proved." },
];

const NEW_PATHS = [
  {
    id: "ai-agent-dev",
    icon: Bot,
    title: "AI Agent Developer",
    text: "Build agents that use tools, remember, ask before risky actions and can be tested. Start with a bare loop, finish with something you can ship.",
    topics: ["Tools and the agent loop", "Memory, retrieval and MCP", "Evaluation and tracing", "Security and human approval"],
  },
  {
    id: "blockchain",
    icon: Blocks,
    title: "Blockchain Developer",
    text: "Write a small chain yourself, then real Solidity. Learn how contracts fail before you trust one with anything.",
    topics: ["Hashes, signatures, consensus", "Solidity and token standards", "Foundry, Hardhat and dApps", "Contract security review"],
  },
];

function ThemeToggle() {
  const { theme, setTheme } = usePrefs();
  const dark = theme === "dark" || (theme === "system" && document.documentElement.classList.contains("dark"));
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

function Paths() {
  const tracks = useTracks();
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
  const sum = (f: (t: (typeof all)[number]) => number) => all.reduce((n, t) => n + f(t), 0);
  return (
    <>
      <p className="max-w-2xl text-lg text-muted">
        {all.length} paths, {sum((t) => t.lessonCount)} lessons, {sum((t) => t.challengeCount)} challenges and {sum((t) => t.projectCount)} projects. New to
        programming? Begin with Programming Foundations.
      </p>
      <Segmented label="Filter career paths" value={group} onChange={setGroup} options={PATH_GROUPS} className="mb-6 mt-6" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {all
          .filter((t) => inGroup(t.id, group))
          .map((t) => {
            const Icon = trackIcon(t.icon);
            return (
              <li key={t.id} className="flex min-w-0 flex-col rounded-2xl p-5" style={{ backgroundColor: `color-mix(in srgb, ${t.color} 13%, var(--surface))` }}>
                <Icon className="size-7" style={{ color: `color-mix(in srgb, ${t.color} 72%, var(--fg))` }} aria-hidden />
                <h3 className="mt-3 text-xl font-bold leading-tight">{t.title}</h3>
                <p className="mb-5 mt-1.5 text-sm leading-relaxed text-fg/80">{t.tagline}</p>
                <p className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg/80">
                  <span>{t.lessonCount} lessons</span>
                  <span>{t.challengeCount} challenges</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden /> about {t.estimatedHours} h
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
  return (
    <Tabs defaultValue="chain" className="min-w-0 rounded-3xl border border-border bg-bg p-4 text-fg shadow-2xl sm:p-5">
      <TabsList className="mb-4 flex w-full [&>button]:flex-1 [&>button]:justify-center [&>button]:px-2">
        <TabsTrigger value="chain">
          <Blocks /> Chain
        </TabsTrigger>
        <TabsTrigger value="agent">
          <Bot /> Agent
        </TabsTrigger>
        <TabsTrigger value="bug">
          <Bug /> Bug
        </TabsTrigger>
      </TabsList>
      <TabsContent value="chain">
        <p className="mb-3 text-sm font-semibold">Change any block. Can you hide it?</p>
        <ChainLab compact />
      </TabsContent>
      <TabsContent value="agent">
        <p className="mb-3 text-sm font-semibold">Switch a guard off. What goes wrong?</p>
        <AgentLab compact />
      </TabsContent>
      <TabsContent value="bug">
        <BugLab />
      </TabsContent>
    </Tabs>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <Link to="/" aria-label="Be A Programmer home">
            <Logo className="[&>span:last-child]:hidden min-[420px]:[&>span:last-child]:inline" />
          </Link>
          <nav className="ml-auto flex items-center gap-1 sm:gap-2" aria-label="Site">
            <a href="#paths" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-fg md:inline">
              Career paths
            </a>
            <Link to="/coverage" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-fg md:inline">
              Coverage
            </Link>
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild variant="accent" size="sm">
              <Link to="/register">Start free</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-brand text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_1fr]">
            <div className="min-w-0">
              <h1 className="font-display text-[2.75rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-[4.5rem]">
                From zero to <span className="text-spark">professional</span> developer
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">
                A free academy that runs on your own computer. Read a lesson, run the code, fix what breaks, then build something real.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="bg-spark text-[#12142a] hover:bg-spark/90">
                  <Link to="/register">
                    Start free <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/15">
                  <Link to="/login">Use the demo account</Link>
                </Button>
              </div>
              <p className="mt-8 max-w-md text-sm leading-relaxed text-white/75">The panel works. Try it before you sign up.</p>
            </div>
            <TryIt />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="new-title">
          <h2 id="new-title" className="max-w-2xl text-3xl font-bold sm:text-4xl">
            Two new paths for software that acts on its own
          </h2>
          <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border">
            {NEW_PATHS.map((p) => (
              <article key={p.id} className="min-w-0 md:px-10 md:first:pl-0 md:last:pr-0">
                <h3 className="flex items-center gap-3 text-2xl font-bold">
                  <p.icon className="size-7 text-accent-strong" aria-hidden /> {p.title}
                </h3>
                <p className="mt-3 leading-relaxed text-muted">{p.text}</p>
                <ul className="mt-5 divide-y divide-border border-y border-border">
                  {p.topics.map((x) => (
                    <li key={x} className="py-2.5 text-[15px] font-medium">
                      {x}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="paths" className="scroll-mt-16 border-t border-border bg-surface/60 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="mb-3 text-3xl font-bold sm:text-4xl">Choose who you want to become</h2>
            <Paths />
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Learn. Code. Break. Build. Become.</h2>
            <p className="mt-4 leading-relaxed text-muted">
              Progress comes from passing quizzes and solving challenges, not from opening pages. Becoming ready for a job takes months, and the planner tells
              you so.
            </p>
          </div>
          <ol className="divide-y divide-border border-y border-border">
            {STEPS.map((p) => (
              <li key={p.step} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:gap-4">
                <h3 className="text-xl font-bold">{p.step}</h3>
                <p className="leading-relaxed text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-brand text-white">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">Write your first program today</h2>
              <p className="mt-2 max-w-xl text-white/85">Tell us where you are starting and how much time you have. You get a plan and a first lesson.</p>
            </div>
            <Button asChild size="lg" className="bg-spark text-[#12142a] hover:bg-spark/90">
              <Link to="/register">
                Start free <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-muted sm:px-6">
          <Logo />
          <p>Your code and progress stay on your machine.</p>
          <Link to="/coverage" className="hover:text-fg">
            Content coverage
          </Link>
        </div>
      </footer>
    </div>
  );
}
