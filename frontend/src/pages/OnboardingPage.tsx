import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Laptop, Monitor, PartyPopper, Sprout, Target } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { TrackIcon, coverageText } from "@/components/roadmap/meta";
import { Button } from "@/components/ui/button";
import { ErrorState, ProgressBar, Skeleton, Spinner } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { useMe, useTracks } from "@/lib/queries";
import type { Dashboard, Experience, Plan, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/stores/prefs";

const EXPERIENCES: { value: Experience; title: string; text: string }[] = [
  { value: "NONE", title: "I have never programmed", text: "Totally fine. We start with what a program even is." },
  { value: "BEGINNER", title: "I have tried a little", text: "A tutorial or two, maybe some HTML or a first script." },
  { value: "SOME", title: "I can write small programs", text: "Variables, loops and functions feel familiar." },
  { value: "PROFESSIONAL", title: "I already work as a developer", text: "You want to switch stack or fill gaps." },
];

const MINUTES = [20, 30, 45, 60, 90, 120, 180];
const DAYS = [3, 4, 5, 6, 7];
const MONTHS = [3, 6, 9, 12, 18, 24];

type Answers = Pick<Profile, "experienceLevel" | "careerTrack" | "extraTracks" | "dailyMinutes" | "studyDaysPerWeek" | "targetMonths" | "language" | "hasLocalEnv">;

const STEPS = ["Experience", "Career path", "Extra tracks", "Your time", "Language & setup"] as const;

function Choice({
  selected,
  onClick,
  children,
  className,
  role = "radio",
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  role?: "radio" | "checkbox";
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "relative w-full min-w-0 cursor-pointer rounded-2xl border bg-surface p-4 text-left transition-all hover:border-accent/60",
        selected ? "border-accent ring-2 ring-accent/30" : "border-border",
        className,
      )}
    >
      {selected && (
        <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-accent text-accent-fg">
          <Check className="size-3.5" />
        </span>
      )}
      {children}
    </button>
  );
}

function Pills<T extends number>({ label, value, options, onChange, suffix }: { label: string; value: T; options: T[]; onChange: (v: T) => void; suffix: string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(o)}
            className={cn(
              "cursor-pointer rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
              value === o ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface hover:border-accent/60",
            )}
          >
            {o} {suffix}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Done({ onContinue, continuing }: { onContinue: () => void; continuing: boolean }) {
  const plan = useQuery({ queryKey: ["planner", "plan"], queryFn: () => http.get<Plan>("/planner/plan") });
  const e = plan.data?.estimate;
  const verdictTone = e?.verdict === "REALISTIC" ? "text-success" : e?.verdict === "TIGHT" ? "text-warning" : "text-danger";
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
      <motion.span
        initial={{ rotate: -20, scale: 0.6 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }}
        className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-brand text-white"
      >
        <PartyPopper className="size-8" />
      </motion.span>
      <h1 className="mt-6 text-3xl font-bold sm:text-4xl">Excellent.</h1>
      <p className="mx-auto mt-2 max-w-md text-lg text-muted">We will start from zero and guide you step by step.</p>

      <div className="card mx-auto mt-8 max-w-md p-5 text-left">
        {plan.isLoading && <Spinner />}
        {plan.isError && <p className="text-sm text-muted">We could not compute your estimate right now - you can see it later in the Planner.</p>}
        {e && (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Your realistic estimate</p>
            <p className="mt-2 text-sm">
              <span className="font-semibold">{e.trackTitle}</span>: about{" "}
              <span className="font-display text-2xl font-bold text-fg">{e.estimatedMonths}</span> months
              <span className="text-muted"> ({e.totalHoursNeeded} hours at {Math.round(e.weeklyMinutes / 60)} h/week)</span>
            </p>
            <p className={cn("mt-2 text-sm font-semibold", verdictTone)}>
              {e.verdict === "REALISTIC" ? "Realistic" : e.verdict === "TIGHT" ? "Tight" : "Unrealistic"} for your {e.targetMonths}-month target
            </p>
            <p className="mt-1 text-sm text-muted">{e.note}</p>
            <p className="mt-3 text-xs text-muted">This is an estimate from your study time and the written content - not a promise. Consistency matters more than speed.</p>
          </>
        )}
      </div>

      <Button variant="accent" size="lg" className="glow mt-8" onClick={onContinue} loading={continuing}>
        Start my first lesson <ArrowRight />
      </Button>
    </motion.div>
  );
}

export default function OnboardingPage() {
  const me = useMe();
  const tracks = useTracks();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const setLang = usePrefs((s) => s.setLang);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [continuing, setContinuing] = useState(false);
  const [a, setA] = useState<Answers | null>(null);

  useEffect(() => {
    if (me.data && !a) {
      const p = me.data.profile;
      setA({
        experienceLevel: p.experienceLevel,
        careerTrack: p.careerTrack,
        extraTracks: p.extraTracks,
        dailyMinutes: p.dailyMinutes,
        studyDaysPerWeek: p.studyDaysPerWeek,
        targetMonths: p.targetMonths,
        language: p.language,
        hasLocalEnv: p.hasLocalEnv,
      });
    }
  }, [me.data, a]);

  const save = useMutation({
    mutationFn: (answers: Answers) => http.put("/me/profile", { ...answers, onboarded: true }),
    meta: { silent: true },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["me"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["planner"] });
      void qc.invalidateQueries({ queryKey: ["tracks"] });
      setDone(true);
    },
  });

  const goFirstLesson = async () => {
    setContinuing(true);
    try {
      const dash = await qc.fetchQuery({ queryKey: ["dashboard"], queryFn: () => http.get<Dashboard>("/dashboard") });
      const id = dash.recommended?.id ?? dash.continueLesson?.id;
      navigate(id ? `/learn/${id}` : "/dashboard", { replace: true });
    } catch {
      navigate("/dashboard", { replace: true });
    }
  };

  if (me.isError) return <ErrorState message={errorMessage(me.error)} onRetry={() => me.refetch()} />;
  if (!a) return <Spinner className="py-24" />;

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((prev) => (prev ? { ...prev, [k]: v } : prev));
  const last = step === STEPS.length - 1;
  const weekly = a.dailyMinutes * a.studyDaysPerWeek;

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" aria-hidden />
      <header className="relative mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
        <Logo />
        {!done && (
          <span className="text-sm text-muted">
            Step {step + 1} of {STEPS.length}
          </span>
        )}
      </header>
      <main className="relative mx-auto max-w-3xl px-4 pb-16 pt-4 sm:px-6">
        {done ? (
          <Done onContinue={goFirstLesson} continuing={continuing} />
        ) : (
          <>
            <ProgressBar value={((step + 1) / STEPS.length) * 100} label="Onboarding progress" className="mb-8" />
            <AnimatePresence mode="wait">
              <motion.section
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.2 }}
                aria-labelledby="step-title"
              >
                {step === 0 && (
                  <>
                    <h1 id="step-title" className="text-2xl font-bold sm:text-3xl">
                      Hi{me.data ? ` ${me.data.user.displayName.split(" ")[0]}` : ""}! Where are you starting from?
                    </h1>
                    <p className="mt-2 text-muted">There is no wrong answer - it only changes where we begin and how we explain.</p>
                    <div role="radiogroup" aria-label="Your experience" className="mt-6 grid gap-3 sm:grid-cols-2">
                      {EXPERIENCES.map((x) => (
                        <Choice key={x.value} selected={a.experienceLevel === x.value} onClick={() => set("experienceLevel", x.value)}>
                          <p className="pr-6 font-semibold">{x.title}</p>
                          <p className="mt-1 text-sm text-muted">{x.text}</p>
                        </Choice>
                      ))}
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <h1 id="step-title" className="text-2xl font-bold sm:text-3xl">
                      What kind of developer do you want to become?
                    </h1>
                    <p className="mt-2 text-muted">
                      Not sure yet? Pick <strong>Programming Foundations</strong> - every path starts there and you can switch later. The
                      coverage shows how much of each path is written today.
                    </p>
                    {tracks.isLoading && (
                      <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <Skeleton key={i} className="h-28" />
                        ))}
                      </div>
                    )}
                    {tracks.isError && <ErrorState message={errorMessage(tracks.error)} onRetry={() => tracks.refetch()} />}
                    <div role="radiogroup" aria-label="Career path" className="mt-6 grid gap-3 sm:grid-cols-2">
                      {tracks.data?.map((t) => (
                        <Choice
                          key={t.id}
                          selected={a.careerTrack === t.id}
                          onClick={() => setA({ ...a, careerTrack: t.id, extraTracks: a.extraTracks.filter((x) => x !== t.id) })}
                        >
                          <div className="flex items-start gap-3 pr-6">
                            <TrackIcon track={t} size="sm" />
                            <div className="min-w-0">
                              <p className="font-semibold leading-tight">{t.title}</p>
                              <p className="mt-0.5 text-sm text-muted">{t.tagline}</p>
                              <p className="mt-2 text-xs text-muted">
                                {coverageText(t)} · ~{t.estimatedHours} h
                              </p>
                            </div>
                          </div>
                        </Choice>
                      ))}
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h1 id="step-title" className="text-2xl font-bold sm:text-3xl">
                      Anything else you are curious about?
                    </h1>
                    <p className="mt-2 text-muted">Optional. Extra tracks show up in your skill trees; your career path stays the main plan.</p>
                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {tracks.data
                        ?.filter((t) => t.id !== a.careerTrack)
                        .map((t) => {
                          const on = a.extraTracks.includes(t.id);
                          return (
                            <Choice
                              key={t.id}
                              role="checkbox"
                              selected={on}
                              onClick={() => set("extraTracks", on ? a.extraTracks.filter((x) => x !== t.id) : [...a.extraTracks, t.id])}
                            >
                              <div className="flex items-center gap-3 pr-6">
                                <TrackIcon track={t} size="sm" />
                                <p className="min-w-0 font-semibold">{t.title}</p>
                              </div>
                            </Choice>
                          );
                        })}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h1 id="step-title" className="text-2xl font-bold sm:text-3xl">
                      How much time can you give it?
                    </h1>
                    <p className="mt-2 text-muted">Be honest - a small, steady habit beats an ambitious plan you cannot keep.</p>
                    <div className="mt-6 space-y-6">
                      <Pills label="Minutes per study day" value={a.dailyMinutes} options={MINUTES} onChange={(v) => set("dailyMinutes", v)} suffix="min" />
                      <Pills label="Study days per week" value={a.studyDaysPerWeek} options={DAYS} onChange={(v) => set("studyDaysPerWeek", v)} suffix="days" />
                      <Pills label="I would like to be job-ready in" value={a.targetMonths} options={MONTHS} onChange={(v) => set("targetMonths", v)} suffix="months" />
                      <p className="flex items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm text-muted">
                        <Target className="size-4 shrink-0 text-accent-strong" />
                        That is about {Math.round((weekly / 60) * 10) / 10} hours a week. We will check if your target is realistic.
                      </p>
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <h1 id="step-title" className="text-2xl font-bold sm:text-3xl">
                      Last two questions
                    </h1>
                    <fieldset className="mt-6">
                      <legend className="mb-2 text-sm font-semibold">Explanation language</legend>
                      <div role="radiogroup" aria-label="Explanation language" className="grid gap-3 sm:grid-cols-2">
                        <Choice selected={a.language === "en"} onClick={() => set("language", "en")}>
                          <p className="font-semibold">English</p>
                          <p className="mt-1 text-sm text-muted">All lessons are written in English.</p>
                        </Choice>
                        <Choice selected={a.language === "bn"} onClick={() => set("language", "bn")}>
                          <p className="font-semibold">বাংলা</p>
                          <p className="mt-1 text-sm text-muted">Translated lessons where available; English otherwise. Code stays in English.</p>
                        </Choice>
                      </div>
                    </fieldset>
                    <fieldset className="mt-6">
                      <legend className="mb-2 text-sm font-semibold">Do you have a local development environment (an editor and a language installed)?</legend>
                      <div role="radiogroup" aria-label="Local development environment" className="grid gap-3 sm:grid-cols-2">
                        <Choice selected={!a.hasLocalEnv} onClick={() => set("hasLocalEnv", false)}>
                          <Monitor className="mb-2 size-5 text-accent-strong" />
                          <p className="font-semibold">Not yet</p>
                          <p className="mt-1 text-sm text-muted">No problem - code runs in the browser here. We will show setup guides later.</p>
                        </Choice>
                        <Choice selected={a.hasLocalEnv} onClick={() => set("hasLocalEnv", true)}>
                          <Laptop className="mb-2 size-5 text-accent-strong" />
                          <p className="font-semibold">Yes</p>
                          <p className="mt-1 text-sm text-muted">Great - projects will suggest running things on your machine too.</p>
                        </Choice>
                      </div>
                    </fieldset>
                  </>
                )}
              </motion.section>
            </AnimatePresence>

            {save.isError && (
              <p role="alert" className="mt-6 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
                {errorMessage(save.error)}
              </p>
            )}

            <div className="mt-10 flex items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0 || save.isPending}>
                <ArrowLeft /> Back
              </Button>
              {last ? (
                <Button
                  variant="accent"
                  size="lg"
                  loading={save.isPending}
                  onClick={() => {
                    setLang(a.language);
                    save.mutate(a);
                  }}
                >
                  <Sprout /> Build my plan
                </Button>
              ) : (
                <Button variant="accent" size="lg" onClick={() => setStep((s) => s + 1)}>
                  {step === 2 && a.extraTracks.length === 0 ? "Skip" : "Next"} <ArrowRight />
                </Button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
