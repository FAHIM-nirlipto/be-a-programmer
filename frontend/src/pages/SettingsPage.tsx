import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bot, CheckCircle2, Cpu, GraduationCap, KeyRound, LogOut, Map as MapIcon, Palette, User, XCircle } from "lucide-react";
import { useRuntimes } from "@/components/code/useRun";
import { TrackIcon } from "@/components/roadmap/meta";
import { PasswordForm } from "@/components/settings/PasswordForm";
import { MENTOR_MODES, Section, SettingRow } from "@/components/settings/Section";
import { Badge, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorState, Segmented, Select, Skeleton, Switch } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { tr, useT } from "@/lib/i18n";
import { useMe, useTracks } from "@/lib/queries";
import type { Experience, Me, MentorMode, MentorStatus, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/stores/auth";
import { usePrefs, type Theme } from "@/stores/prefs";

type ProfilePatch = Partial<Profile> & { displayName?: string };

function useSaveProfile() {
  const qc = useQueryClient();
  const setUser = useAuth((s) => s.setUser);
  return useMutation({
    mutationFn: (patch: ProfilePatch) => http.put<Me>("/me/profile", patch),
    onSuccess: (me, patch) => {
      if (me?.user) {
        qc.setQueryData(["me"], me);
        setUser(me.user);
      } else void qc.invalidateQueries({ queryKey: ["me"] });
      const affectsPlan = ["careerTrack", "extraTracks", "dailyMinutes", "studyDaysPerWeek", "targetMonths", "experienceLevel"].some((k) => k in patch);
      if (affectsPlan || "displayName" in patch) {
        for (const k of ["dashboard", "tracks", "track", "skills", "planner", "portfolio"]) void qc.invalidateQueries({ queryKey: [k] });
      }
      toast.success(tr("account.settings.saved"));
    },
  });
}

function RuntimesStatus() {
  const r = useRuntimes();
  const t = useT();
  if (r.isLoading) return <Skeleton className="h-32" />;
  if (r.isError || !r.data) return <ErrorState message={errorMessage(r.error)} onRetry={() => r.refetch()} />;
  const [noteBefore, noteAfter] = t("account.settings.runtimesNote", {
    timeout: r.data.limits.timeoutSeconds,
    kb: Math.round(r.data.limits.maxOutputBytes / 1024),
  }).split("{mode}");
  return (
    <>
      <ul className="grid gap-2 sm:grid-cols-2">
        {Object.values(r.data.runtimes).map((rt) => (
          <li key={rt.language} className={cn("min-w-0 rounded-xl border p-3", rt.available ? "border-success/30 bg-success-soft/40" : "border-warning/40 bg-warning-soft/40")}>
            <div className="flex items-center gap-2">
              {rt.available ? <CheckCircle2 className="size-4 shrink-0 text-success" /> : <XCircle className="size-4 shrink-0 text-warning" />}
              <span className="font-mono text-sm font-semibold">{rt.language}</span>
              <span className="ml-auto text-xs font-medium">{rt.available ? t("account.settings.available") : t("account.settings.notAvailable")}</span>
            </div>
            {rt.version && <p className="mt-1 truncate text-xs text-muted" title={rt.version}>{rt.version}</p>}
            <p className="mt-1 break-words text-xs text-muted">{rt.detail}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        {noteBefore}
        <span className="font-mono">{r.data.mode}</span>
        {noteAfter}
      </p>
    </>
  );
}

function MentorStatusPanel() {
  const s = useQuery({ queryKey: ["mentor", "status"], queryFn: () => http.get<MentorStatus>("/mentor/status") });
  const t = useT();
  if (s.isLoading) return <Skeleton className="h-32" />;
  if (s.isError || !s.data) return <ErrorState message={errorMessage(s.error)} onRetry={() => s.refetch()} />;
  const [fromBefore, fromAfter] = t("account.settings.answersFrom").split("{label}");
  return (
    <>
      <p className="mb-3 text-sm">
        {fromBefore}
        <strong>{s.data.activeLabel}</strong>
        {fromAfter}{" "}
        {s.data.aiAvailable ? <Badge tone="success">{t("account.settings.aiModel")}</Badge> : <Badge>{t("account.settings.offlineRuleBased")}</Badge>}
      </p>
      <ul className="space-y-2">
        {s.data.providers.map((p) => (
          <li key={p.id} className={cn("min-w-0 rounded-xl border p-3", p.id === s.data.activeProvider ? "border-accent/50 bg-accent-soft/40" : "border-border")}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">{p.label}</span>
              {p.id === s.data.activeProvider && <Badge tone="accent">{t("account.settings.active")}</Badge>}
              <span className="ml-auto flex gap-1.5">
                <Badge tone={p.configured ? "success" : "neutral"}>{p.configured ? t("account.settings.configured") : t("account.settings.notConfigured")}</Badge>
                <Badge tone={p.reachable ? "success" : "neutral"}>{p.reachable ? t("account.settings.reachable") : t("account.settings.unreachable")}</Badge>
              </span>
            </div>
            <p className="mt-1.5 break-words text-xs text-muted">{p.help}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        {t("account.settings.providersNote")}
      </p>
    </>
  );
}

export default function SettingsPage() {
  const t = useT();
  const me = useMe();
  const tracks = useTracks();
  const save = useSaveProfile();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const clear = useAuth((s) => s.clear);
  const { theme, setTheme, setLang } = usePrefs();
  const [name, setName] = useState("");
  const [study, setStudy] = useState({ dailyMinutes: 60, studyDaysPerWeek: 5, targetMonths: 12 });

  useEffect(() => {
    if (!me.data) return;
    setName(me.data.user.displayName);
    const p = me.data.profile;
    setStudy({ dailyMinutes: p.dailyMinutes, studyDaysPerWeek: p.studyDaysPerWeek, targetMonths: p.targetMonths });
  }, [me.data]);

  if (me.isLoading) return <Skeleton className="h-96" />;
  if (me.isError || !me.data) return <ErrorState message={errorMessage(me.error)} onRetry={() => me.refetch()} />;
  const p = me.data.profile;
  const u = me.data.user;
  const studyChanged = study.dailyMinutes !== p.dailyMinutes || study.studyDaysPerWeek !== p.studyDaysPerWeek || study.targetMonths !== p.targetMonths;
  const studyValid =
    study.dailyMinutes >= 10 && study.dailyMinutes <= 600 && study.studyDaysPerWeek >= 1 && study.studyDaysPerWeek <= 7 && study.targetMonths >= 1 && study.targetMonths <= 60;

  const signOut = () => {
    clear();
    qc.clear();
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <PageHeader eyebrow={t("nav.settings")} title={t("nav.settings")} description={t("account.settings.description")} />

      <Section icon={User} title={t("account.settings.profile")}>
        <form
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && name.trim() !== u.displayName) save.mutate({ displayName: name.trim() });
          }}
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <label htmlFor="displayName" className="text-sm font-medium">
              {t("account.settings.displayName")}
            </label>
            <Input id="displayName" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <Button type="submit" variant="outline" disabled={!name.trim() || name.trim() === u.displayName} loading={!!(save.isPending && save.variables && "displayName" in save.variables)}>
            {t("account.settings.saveName")}
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted">
          {t("account.settings.signedInAs")} <span className="font-mono">@{u.username}</span> · {u.email}
        </p>
      </Section>

      <Section icon={MapIcon} title={t("account.settings.careerTrack")} description={t("account.settings.careerTrackText")}>
        {tracks.isLoading && <Skeleton className="h-24" />}
        {tracks.data && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="careerTrack" className="text-sm font-medium">
                {t("account.settings.careerPath")}
              </label>
              <Select
                id="careerTrack"
                value={p.careerTrack}
                onChange={(e) => save.mutate({ careerTrack: e.target.value, extraTracks: p.extraTracks.filter((x) => x !== e.target.value) })}
              >
                {tracks.data.map((x) => (
                  <option key={x.id} value={x.id}>
                    {t("account.settings.trackOption", { title: x.title, done: x.modulesWithContent, total: x.moduleCount })}
                  </option>
                ))}
              </Select>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">{t("account.settings.extraTracks")}</legend>
              <div className="flex flex-wrap gap-2">
                {tracks.data
                  .filter((x) => x.id !== p.careerTrack)
                  .map((x) => {
                    const on = p.extraTracks.includes(x.id);
                    return (
                      <button
                        key={x.id}
                        type="button"
                        aria-pressed={on}
                        disabled={save.isPending}
                        onClick={() => save.mutate({ extraTracks: on ? p.extraTracks.filter((id) => id !== x.id) : [...p.extraTracks, x.id] })}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm font-medium transition-colors disabled:opacity-60",
                          on ? "border-accent bg-accent-soft text-accent-strong" : "border-border hover:border-accent/50",
                        )}
                      >
                        <TrackIcon track={x} size="sm" className="size-7 rounded-full [&_svg]:size-3.5" />
                        {x.title}
                      </button>
                    );
                  })}
              </div>
            </fieldset>
            <Button asChild variant="link" className="px-0">
              <Link to="/roadmaps">{t("account.settings.compareRoadmaps")}</Link>
            </Button>
          </div>
        )}
      </Section>

      <Section icon={GraduationCap} title={t("account.settings.study")} description={t("account.settings.studyText")}>
        <SettingRow label={t("account.settings.experience")}>
          <Select aria-label={t("account.settings.experience")} value={p.experienceLevel} onChange={(e) => save.mutate({ experienceLevel: e.target.value as Experience })} className="sm:w-56">
            <option value="NONE">{t("account.settings.expNone")}</option>
            <option value="BEGINNER">{t("account.settings.expBeginner")}</option>
            <option value="SOME">{t("account.settings.expSome")}</option>
            <option value="PROFESSIONAL">{t("account.settings.expPro")}</option>
          </Select>
        </SettingRow>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (studyValid && studyChanged) save.mutate(study);
          }}
        >
          <SettingRow label={t("account.settings.minutesPerDay")} hint="10-600" htmlFor="dailyMinutes">
            <Input id="dailyMinutes" type="number" min={10} max={600} className="sm:w-32" value={study.dailyMinutes} onChange={(e) => setStudy({ ...study, dailyMinutes: Number(e.target.value) })} />
          </SettingRow>
          <SettingRow label={t("account.settings.daysPerWeek")} hint="1-7" htmlFor="studyDays">
            <Input id="studyDays" type="number" min={1} max={7} className="sm:w-32" value={study.studyDaysPerWeek} onChange={(e) => setStudy({ ...study, studyDaysPerWeek: Number(e.target.value) })} />
          </SettingRow>
          <SettingRow label={t("account.settings.targetMonths")} hint="1-60" htmlFor="targetMonths">
            <Input id="targetMonths" type="number" min={1} max={60} className="sm:w-32" value={study.targetMonths} onChange={(e) => setStudy({ ...study, targetMonths: Number(e.target.value) })} />
          </SettingRow>
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            {!studyValid && <p className="text-xs text-danger">{t("account.settings.rangeError")}</p>}
            <Button type="submit" variant="accent" disabled={!studyValid || !studyChanged}>
              {t("account.settings.saveStudyPlan")}
            </Button>
          </div>
        </form>
      </Section>

      <Section icon={Palette} title={t("account.settings.appearance")}>
        <SettingRow label={t("account.settings.explanationLanguage")} hint={t("account.settings.languageHint")}>
          <Segmented
            label={t("account.settings.explanationLanguage")}
            value={p.language}
            onChange={(v) => {
              setLang(v);
              save.mutate({ language: v });
            }}
            options={[
              { value: "en", label: "English" },
              { value: "bn", label: "বাংলা" },
            ]}
          />
        </SettingRow>
        <SettingRow label={t("account.settings.theme")}>
          <Segmented<Theme>
            label={t("account.settings.theme")}
            value={theme}
            onChange={(v) => {
              setTheme(v);
              save.mutate({ theme: v });
            }}
            options={[
              { value: "system", label: t("account.settings.themeSystem") },
              { value: "light", label: t("account.settings.themeLight") },
              { value: "dark", label: t("account.settings.themeDark") },
            ]}
          />
        </SettingRow>
        <SettingRow label={t("account.settings.localEnv")} hint={t("account.settings.localEnvHint")} htmlFor="hasLocalEnv">
          <Switch id="hasLocalEnv" checked={p.hasLocalEnv} onCheckedChange={(v) => save.mutate({ hasLocalEnv: v })} />
        </SettingRow>
      </Section>

      <Section icon={Bot} title={t("account.settings.mentor")} description={t("account.settings.mentorText")}>
        <div role="radiogroup" aria-label={t("account.settings.mentorModeAria")} className="grid gap-2 sm:grid-cols-2">
          {MENTOR_MODES.map((m) => {
            const on = p.mentorMode === m.value;
            return (
              <button
                key={m.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => save.mutate({ mentorMode: m.value as MentorMode })}
                className={cn(
                  "min-w-0 cursor-pointer rounded-xl border p-3 text-left transition-colors",
                  on ? "border-accent bg-accent-soft/60 ring-1 ring-accent/30" : "border-border hover:border-accent/50",
                )}
              >
                <span className="block text-sm font-semibold">{t(m.titleKey)}</span>
                <span className="mt-0.5 block text-xs text-muted">{t(m.textKey)}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-6 border-t border-border pt-4">
          <h3 className="mb-3 text-sm font-semibold">{t("account.settings.mentorEngine")}</h3>
          <MentorStatusPanel />
        </div>
      </Section>

      <Section icon={Cpu} title={t("account.settings.runtimes")} description={t("account.settings.runtimesText")}>
        <RuntimesStatus />
      </Section>

      <Section icon={KeyRound} title={t("account.password.title")} description={t("account.password.text")}>
        <PasswordForm />
      </Section>

      <Section icon={LogOut} title={t("account.settings.account")}>
        <Button variant="danger" onClick={signOut}>
          <LogOut /> {t("nav.signOut")}
        </Button>
      </Section>
    </div>
  );
}
