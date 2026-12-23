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
import { useT, type MessageKey } from "@/lib/i18n";
import { useMe, useTracks } from "@/lib/queries";
import type { Dashboard, Experience, Plan, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/stores/prefs";

const EXPERIENCES: { value: Experience; titleKey: MessageKey; textKey: MessageKey }[] = [
  { value: "NONE", titleKey: "account.onboarding.expNoneTitle", textKey: "account.onboarding.expNoneText" },
  { value: "BEGINNER", titleKey: "account.onboarding.expBeginnerTitle", textKey: "account.onboarding.expBeginnerText" },
  { value: "SOME", titleKey: "account.onboarding.expSomeTitle", textKey: "account.onboarding.expSomeText" },
  { value: "PROFESSIONAL", titleKey: "account.onboarding.expProTitle", textKey: "account.onboarding.expProText" },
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
  const t = useT();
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
      <h1 className="mt-6 text-3xl font-bold sm:text-4xl">{t("account.onboarding.doneTitle")}</h1>
      <p className="mx-auto mt-2 max-w-md text-lg text-muted">{t("account.onboarding.doneText")}</p>

      <div className="card mx-auto mt-8 max-w-md p-5 text-left">
        {plan.isLoading && <Spinner />}
        {plan.isError && <p className="text-sm text-muted">{t("account.onboarding.estimateError")}</p>}
        {e && (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t("account.onboarding.estimateTitle")}</p>
            <p className="mt-2 text-sm">
              <span className="font-semibold">{e.trackTitle}</span>: {t("account.onboarding.estimateAbout")}{" "}
              <span className="font-display text-2xl font-bold text-fg">{e.estimatedMonths}</span> {t("account.onboarding.estimateMonths")}
              <span className="text-muted"> {t("account.onboarding.estimateDetail", { hours: e.totalHoursNeeded, weekly: Math.round(e.weeklyMinutes / 60) })}</span>
            </p>
            <p className={cn("mt-2 text-sm font-semibold", verdictTone)}>
              {t(
                e.verdict === "REALISTIC" ? "account.onboarding.verdictRealistic" : e.verdict === "TIGHT" ? "account.onboarding.verdictTight" : "account.onboarding.verdictUnrealistic",
                { n: e.targetMonths },
              )}
            </p>
            <p className="mt-1 text-sm text-muted">{e.note}</p>
            <p className="mt-3 text-xs text-muted">{t("account.onboarding.estimateNote")}</p>
          </>
        )}
      </div>

      <Button variant="accent" size="lg" className="glow mt-8" onClick={onContinue} loading={continuing}>
        {t("account.onboarding.startFirstLesson")} <ArrowRight />
      </Button>
    </motion.div>
  );
}

export default function OnboardingPage() {
  const t = useT();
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
  const firstName = me.data?.user.displayName.split(" ")[0];
  const [pickBefore, pickAfter] = t("account.onboarding.step1Text").split("{track}");

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" aria-hidden />
      <header className="relative mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
        <Logo />
        {!done && (
          <span className="text-sm text-muted">
            {t("account.onboarding.stepOf", { n: step + 1, total: STEPS.length })}
          </span>
        )}
      </header>
      <main className="relative mx-auto max-w-3xl px-4 pb-16 pt-4 sm:px-6">
        {done ? (
          <Done onContinue={goFirstLesson} continuing={continuing} />
        ) : (
          <>
            <ProgressBar value={((step + 1) / STEPS.length) * 100} label={t("account.onboarding.progressLabel")} className="mb-8" />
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
                      {me.data ? t("account.onboarding.step0TitleName", { name: firstName ?? "" }) : t("account.onboarding.step0Title")}
                    </h1>
                    <p className="mt-2 text-muted">{t("account.onboarding.step0Text")}</p>
                    <div role="radiogroup" aria-label={t("account.onboarding.experienceAria")} className="mt-6 grid gap-3 sm:grid-cols-2">
                      {EXPERIENCES.map((x) => (
                        <Choice key={x.value} selected={a.experienceLevel === x.value} onClick={() => set("experienceLevel", x.value)}>
                          <p className="pr-6 font-semibold">{t(x.titleKey)}</p>
                          <p className="mt-1 text-sm text-muted">{t(x.textKey)}</p>
                        </Choice>
                      ))}
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <h1 id="step-title" className="text-2xl font-bold sm:text-3xl">
                      {t("account.onboarding.step1Title")}
                    </h1>
                    <p className="mt-2 text-muted">
                      {pickBefore}
                      <strong>{tracks.data?.find((x) => x.id === "fundamentals")?.title ?? t("account.onboarding.foundations")}</strong>
                      {pickAfter}
                    </p>
                    {tracks.isLoading && (
                      <div className="mt-6 grid gap-3 sm:grid-cols-2">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <Skeleton key={i} className="h-28" />
                        ))}
                      </div>
                    )}
                    {tracks.isError && <ErrorState message={errorMessage(tracks.error)} onRetry={() => tracks.refetch()} />}
                    <div role="radiogroup" aria-label={t("account.onboarding.careerPath")} className="mt-6 grid gap-3 sm:grid-cols-2">
                      {tracks.data?.map((tr) => (
                        <Choice
                          key={tr.id}
                          selected={a.careerTrack === tr.id}
                          onClick={() => setA({ ...a, careerTrack: tr.id, extraTracks: a.extraTracks.filter((x) => x !== tr.id) })}
                        >
                          <div className="flex items-start gap-3 pr-6">
                            <TrackIcon track={tr} size="sm" />
                            <div className="min-w-0">
                              <p className="font-semibold leading-tight">{tr.title}</p>
                              <p className="mt-0.5 text-sm text-muted">{tr.tagline}</p>
                              <p className="mt-2 text-xs text-muted">
                                {coverageText(tr)} · {t("account.onboarding.hoursShort", { n: tr.estimatedHours })}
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
                      {t("account.onboarding.step2Title")}
                    </h1>
                    <p className="mt-2 text-muted">{t("account.onboarding.step2Text")}</p>
                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {tracks.data
                        ?.filter((tr) => tr.id !== a.careerTrack)
                        .map((tr) => {
                          const on = a.extraTracks.includes(tr.id);
                          return (
                            <Choice
                              key={tr.id}
                              role="checkbox"
                              selected={on}
                              onClick={() => set("extraTracks", on ? a.extraTracks.filter((x) => x !== tr.id) : [...a.extraTracks, tr.id])}
                            >
                              <div className="flex items-center gap-3 pr-6">
                                <TrackIcon track={tr} size="sm" />
                                <p className="min-w-0 font-semibold">{tr.title}</p>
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
                      {t("account.onboarding.step3Title")}
                    </h1>
                    <p className="mt-2 text-muted">{t("account.onboarding.step3Text")}</p>
                    <div className="mt-6 space-y-6">
                      <Pills label={t("account.onboarding.minutesPerDay")} value={a.dailyMinutes} options={MINUTES} onChange={(v) => set("dailyMinutes", v)} suffix={t("account.onboarding.unitMin")} />
                      <Pills label={t("account.onboarding.daysPerWeek")} value={a.studyDaysPerWeek} options={DAYS} onChange={(v) => set("studyDaysPerWeek", v)} suffix={t("account.onboarding.unitDays")} />
                      <Pills label={t("account.onboarding.jobReadyIn")} value={a.targetMonths} options={MONTHS} onChange={(v) => set("targetMonths", v)} suffix={t("account.onboarding.unitMonths")} />
                      <p className="flex items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm text-muted">
                        <Target className="size-4 shrink-0 text-accent-strong" />
                        {t("account.onboarding.weeklyHours", { n: Math.round((weekly / 60) * 10) / 10 })}
                      </p>
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <h1 id="step-title" className="text-2xl font-bold sm:text-3xl">
                      {t("account.onboarding.step4Title")}
                    </h1>
                    <fieldset className="mt-6">
                      <legend className="mb-2 text-sm font-semibold">{t("account.onboarding.explanationLanguage")}</legend>
                      <div role="radiogroup" aria-label={t("account.onboarding.explanationLanguage")} className="grid gap-3 sm:grid-cols-2">
                        <Choice selected={a.language === "en"} onClick={() => set("language", "en")}>
                          <p className="font-semibold">English</p>
                          <p className="mt-1 text-sm text-muted">{t("account.onboarding.langEnText")}</p>
                        </Choice>
                        <Choice selected={a.language === "bn"} onClick={() => set("language", "bn")}>
                          <p className="font-semibold">বাংলা</p>
                          <p className="mt-1 text-sm text-muted">{t("account.onboarding.langBnText")}</p>
                        </Choice>
                      </div>
                    </fieldset>
                    <fieldset className="mt-6">
                      <legend className="mb-2 text-sm font-semibold">{t("account.onboarding.envQuestion")}</legend>
                      <div role="radiogroup" aria-label={t("account.onboarding.envAria")} className="grid gap-3 sm:grid-cols-2">
                        <Choice selected={!a.hasLocalEnv} onClick={() => set("hasLocalEnv", false)}>
                          <Monitor className="mb-2 size-5 text-accent-strong" />
                          <p className="font-semibold">{t("account.onboarding.envNo")}</p>
                          <p className="mt-1 text-sm text-muted">{t("account.onboarding.envNoText")}</p>
                        </Choice>
                        <Choice selected={a.hasLocalEnv} onClick={() => set("hasLocalEnv", true)}>
                          <Laptop className="mb-2 size-5 text-accent-strong" />
                          <p className="font-semibold">{t("account.onboarding.envYes")}</p>
                          <p className="mt-1 text-sm text-muted">{t("account.onboarding.envYesText")}</p>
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
                <ArrowLeft /> {t("common.back")}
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
                  <Sprout /> {t("account.onboarding.buildPlan")}
                </Button>
              ) : (
                <Button variant="accent" size="lg" onClick={() => setStep((s) => s + 1)}>
                  {step === 2 && a.extraTracks.length === 0 ? t("account.onboarding.skip") : t("common.next")} <ArrowRight />
                </Button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
