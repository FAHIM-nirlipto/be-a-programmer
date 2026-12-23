import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pause, Play, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { http } from "@/lib/api";
import { useT } from "@/lib/i18n";
import type { LearningSession } from "@/lib/types";

function fmt(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** A focus timer. Time is only recorded when the learner presses "Log" - nothing is logged automatically. */
export function StudyTimer() {
  const t = useT();
  const qc = useQueryClient();
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [manual, setManual] = useState("");
  const [note, setNote] = useState("");
  const startedAt = useRef<number | null>(null);
  const base = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (startedAt.current) setElapsed(base.current + Math.floor((Date.now() - startedAt.current) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    startedAt.current = Date.now();
    base.current = elapsed;
    setRunning(true);
  };
  const pause = () => {
    setRunning(false);
    startedAt.current = null;
  };
  const reset = () => {
    pause();
    setElapsed(0);
    base.current = 0;
  };

  const timerMinutes = Math.round(elapsed / 60);
  const manualMinutes = Number(manual);
  const minutes = manual.trim() ? manualMinutes : timerMinutes;
  const valid = Number.isInteger(minutes) && minutes >= 1 && minutes <= 600;

  const log = useMutation({
    mutationFn: () => http.post<LearningSession>("/planner/sessions", { minutes, note: note.trim() || undefined }),
    onSuccess: (s) => {
      toast.success(t("grow.timer.logged", { n: s.minutes }));
      reset();
      setManual("");
      setNote("");
      void qc.invalidateQueries({ queryKey: ["planner"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  return (
    <Card className="min-w-0">
      <h2 className="text-base font-semibold">{t("grow.timer.title")}</h2>
      <p className="mt-1 text-xs text-muted">{t("grow.timer.hint")}</p>
      <p className="my-5 text-center font-mono text-5xl font-bold tabular-nums" aria-live="off" role="timer" aria-label={t("grow.timer.elapsedLabel")}>
        {fmt(elapsed)}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {running ? (
          <Button variant="secondary" onClick={pause}>
            <Pause /> {t("grow.timer.pause")}
          </Button>
        ) : (
          <Button variant="accent" onClick={start}>
            <Play /> {elapsed > 0 ? t("grow.timer.resume") : t("common.start")}
          </Button>
        )}
        <Button variant="ghost" onClick={reset} disabled={elapsed === 0}>
          <RotateCcw /> {t("common.reset")}
        </Button>
      </div>
      <form
        className="mt-6 space-y-3 border-t border-border pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) log.mutate();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
          <Field label={t("grow.timer.minutesLabel")} htmlFor="log-minutes" hint={manual.trim() ? undefined : t("grow.timer.timerHint", { n: timerMinutes })}>
            <Input id="log-minutes" type="number" inputMode="numeric" min={1} max={600} placeholder={String(timerMinutes || "")} value={manual} onChange={(e) => setManual(e.target.value)} />
          </Field>
          <Field label={t("grow.timer.noteLabel")} htmlFor="log-note">
            <Input id="log-note" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("grow.timer.notePlaceholder")} />
          </Field>
        </div>
        <Button type="submit" variant="outline" className="w-full" disabled={!valid} loading={log.isPending}>
          <Save /> {valid ? t("grow.timer.logMinutes", { n: minutes }) : t("grow.timer.logTime")}
        </Button>
      </form>
    </Card>
  );
}
