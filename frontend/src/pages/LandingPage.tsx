import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Bug,
  CheckCircle2,
  Clock,
  FolderKanban,
  Moon,
  PlayCircle,
  Sun,
  WifiOff,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { HeroCode, MottoLine } from "@/components/home/HeroCode";
import { TrackIcon, coverageText } from "@/components/roadmap/meta";
import { Button } from "@/components/ui/button";
import { ErrorState, ProgressBar, Skeleton } from "@/components/ui/misc";
import { errorMessage } from "@/lib/api";
import { useTracks } from "@/lib/queries";
import { usePrefs } from "@/stores/prefs";

const FEATURES = [
  {
    icon: PlayCircle,
    title: "Real code execution",
    text: "Java, Python, JavaScript and SQL run for real on the server. Output is never simulated - if a runtime is missing, we tell you.",
  },
  {
    icon: FolderKanban,
    title: "Projects, not just exercises",
    text: "Build realistic applications milestone by milestone, with acceptance criteria, architecture notes and README templates.",
  },
  {
    icon: Bug,
    title: "Debugging Lab",
    text: "Professional developers spend much of their time reading broken code. Practise reading errors, forming hypotheses and fixing bugs.",
  },
  {
    icon: Bot,
    title: "Offline AI mentor",
    text: "A mentor that works without internet using built-in teaching rules, and can use a local Ollama model when you set one up. It always says which one answered.",
  },
  {
    icon: BarChart3,
    title: "Honest progress",
    text: "Competency is earned by passing quizzes and challenges - opening a lesson is not mastery. Time estimates are realistic, never hype.",
  },
  {
    icon: WifiOff,
    title: "Offline-first",
    text: "Lessons, examples, runtimes and the mentor all run on your own machine. No subscription, no paywall.",
  },
];

const PHILOSOPHY = [
  { step: "Learn", text: "Short lessons in plain English (and বাংলা), with the why before the how." },
  { step: "Code", text: "Type it yourself. Lessons end with an exercise that really runs." },
  { step: "Break", text: "Mistakes are the curriculum. Read errors, predict output, fix broken code." },
  { step: "Build", text: "Projects that look like real work: requirements, tests, a README, a repo." },
  { step: "Become", text: "A developer who can explain, debug and ship - and show the evidence." },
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

function Tracks() {
  const tracks = useTracks();
  if (tracks.isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-48" />
        ))}
      </div>
    );
  }
  if (tracks.isError) return <ErrorState message={errorMessage(tracks.error)} onRetry={() => tracks.refetch()} />;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tracks.data?.map((t, i) => (
        <motion.article
          key={t.id}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ delay: (i % 3) * 0.06 }}
          className="card group relative flex min-w-0 flex-col overflow-hidden p-5 transition-shadow hover:shadow-lg"
        >
          <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: t.color }} aria-hidden />
          <div className="flex items-start gap-3">
            <TrackIcon track={t} />
            <div className="min-w-0">
              <h3 className="text-lg font-semibold leading-tight">{t.title}</h3>
              <p className="mt-0.5 text-sm text-muted">{t.tagline}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {t.languages.map((l) => (
              <span key={l} className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-muted">
                {l}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-0.5 text-[11px] text-muted">
              <Clock className="size-3" /> ~{t.estimatedHours} h
            </span>
          </div>
          <div className="mt-auto pt-5">
            <div className="mb-1.5 flex justify-between gap-2 text-xs">
              <span className="text-muted">Content written</span>
              <span className="font-semibold">{coverageText(t)}</span>
            </div>
            <ProgressBar value={t.coveragePercent} label={`${t.title} content coverage`} />
            <p className="mt-2 text-xs text-muted">
              {t.lessonCount} lessons · {t.challengeCount} challenges · {t.projectCount} projects
            </p>
          </div>
        </motion.article>
      ))}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-bg/80 backdrop-blur">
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

      {/* ------------------------------------------------------------ hero */}
      <section className="relative">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] max-w-[200vw] -translate-x-1/2 rounded-full bg-accent/25 blur-[120px]" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="min-w-0">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 text-xs font-semibold text-muted">
              <span className="size-2 animate-pulse rounded-full bg-lime" /> Free · offline-first · English &amp; বাংলা
            </p>
            <h1 className="font-display text-[2.5rem] font-bold leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
              From Zero to <span className="text-gradient">Professional</span> Developer
            </h1>
            <p className="mt-5 font-display text-2xl font-semibold text-fg sm:text-3xl">
              <MottoLine />
            </p>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-muted">
              A structured academy that starts from absolute zero and grows with you to professional level: real lessons, code
              that really runs, a debugging lab, real projects and a mentor - with honest progress you earn.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="accent" size="lg" className="glow">
                <Link to="/register">
                  Start free <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted">
              Want to look around first? Demo account <code className="font-mono text-fg">learner</code> /{" "}
              <code className="font-mono text-fg">learner12345</code>.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24, rotate: 1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="min-w-0"
          >
            <HeroCode />
          </motion.div>
        </div>
      </section>

      {/* ------------------------------------------------------------ difference */}
      <section className="border-y border-border bg-surface/50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">What makes it different</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold sm:text-4xl">Built like a real developer's job - not a video playlist.</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 3) * 0.07 }}
                className="card min-w-0 p-6"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent-strong">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ paths */}
      <section id="paths" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">Career paths</p>
              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Choose who you want to become</h2>
              <p className="mt-2 max-w-2xl text-muted">
                Every path starts from Programming Foundations. We show exactly how much of each path is written today - some
                modules are still planned.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/coverage">
                Full coverage report <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="mt-10">
            <Tracks />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ philosophy */}
      <section className="relative overflow-hidden border-t border-border py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">Learning philosophy</p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
            Learn. Code. Break. Build. <span className="text-gradient">Become.</span>
          </h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PHILOSOPHY.map((p, i) => (
              <li key={p.step} className="card relative min-w-0 p-5">
                <span className="font-mono text-xs text-muted">0{i + 1}</span>
                <h3 className="mt-1 text-xl font-bold">{p.step}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
          <ul className="mt-10 grid gap-3 text-sm sm:grid-cols-3">
            {[
              "No fake results: code output and grades come from the real engine.",
              "Realistic timelines - becoming job-ready takes months, not days.",
              "Achievements are learning records, not accredited certificates.",
            ].map((s) => (
              <li key={s} className="flex gap-2 text-muted">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-brand px-6 py-14 text-center text-white sm:px-12">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-20" aria-hidden />
          <h2 className="relative text-3xl font-bold sm:text-4xl">Your first program is closer than you think.</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-white/85">
            Tell us where you are starting from and how much time you have. We will build an honest plan and guide you step by
            step.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="bg-white text-[#12142a] hover:bg-white/90">
              <Link to="/register">
                Start free <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/15">
              <Link to="/login">I already have an account</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-muted sm:px-6">
          <Logo />
          <p>Runs on your machine. Your code and progress stay with you.</p>
          <Link to="/coverage" className="hover:text-fg">
            Content coverage
          </Link>
        </div>
      </footer>
    </div>
  );
}
