import { Link } from "react-router-dom";
import { BookOpen, CheckCircle2, Hourglass, Swords } from "lucide-react";
import type { SkillNode, StageNode } from "@/lib/types";
import { cn } from "@/lib/utils";
import { COMPETENCY, COMPETENCY_ORDER, CompetencyChip } from "./meta";

export function SkillLegend() {
  return (
    <section aria-labelledby="legend-title" className="card p-4">
      <h3 id="legend-title" className="text-sm font-semibold">
        How competency works
      </h3>
      <p className="mt-1 text-xs text-muted">
        Competency is <strong className="text-fg">earned by assessments</strong> - passing lesson quizzes and exercises and solving the
        module's challenges. Opening or reading a lesson does not change it.
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {COMPETENCY_ORDER.map((c) => (
          <li key={c} className="flex min-w-0 items-start gap-2 text-xs">
            <CompetencyChip value={c} className="shrink-0" />
            <span className="text-muted">{COMPETENCY[c].meaning}</span>
          </li>
        ))}
        <li className="flex min-w-0 items-start gap-2 text-xs">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] font-semibold text-muted">
            <Hourglass className="size-3" /> Planned
          </span>
          <span className="text-muted">Module is on the roadmap but its lessons are not written yet.</span>
        </li>
      </ul>
    </section>
  );
}

function skillLink(s: SkillNode): string | null {
  if (s.planned) return null;
  if (s.nextLessonId) return `/learn/${s.nextLessonId}`;
  if (s.challengeCount > 0) return `/challenges?module=${s.id}`;
  return null;
}

function SkillCard({ s }: { s: SkillNode }) {
  const c = COMPETENCY[s.competency];
  const href = skillLink(s);
  const complete = s.lessonCount > 0 && s.lessonsCompleted === s.lessonCount;
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className={cn("min-w-0 text-sm font-semibold leading-snug", s.planned && "text-muted")}>{s.title}</p>
        {s.planned ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] font-semibold text-muted">
            <Hourglass className="size-3" /> Planned
          </span>
        ) : (
          <CompetencyChip value={s.competency} className="shrink-0" />
        )}
      </div>
      {s.summary && <p className="mt-1 line-clamp-2 text-xs text-muted">{s.summary}</p>}
      {!s.planned && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            {complete ? <CheckCircle2 className="size-3.5 text-success" /> : <BookOpen className="size-3.5" />}
            {s.lessonsCompleted}/{s.lessonCount} lessons
          </span>
          <span className="inline-flex items-center gap-1">
            <Swords className="size-3.5" />
            {s.challengesSolved}/{s.challengeCount} challenges
          </span>
        </div>
      )}
      <p className="mt-2 text-[11px] text-muted">{s.explanation}</p>
    </>
  );
  const cls = cn(
    "block h-full min-w-0 rounded-xl border-2 bg-surface p-3.5 transition-all",
    s.planned ? "border-dashed border-border bg-surface-2/40" : c.ring,
    href && "hover:-translate-y-0.5 hover:shadow-md focus-visible:-translate-y-0.5",
  );
  return href ? (
    <Link to={href} className={cls} aria-label={`${s.title}: ${c.label}. ${s.nextLessonId ? "Open next lesson" : "Open challenges"}`}>
      {body}
    </Link>
  ) : (
    <div className={cls} data-planned={s.planned || undefined}>
      {body}
    </div>
  );
}

export function SkillTree({ stages, color }: { stages: StageNode[]; color: string }) {
  return (
    <ol className="relative space-y-8">
      {stages.map((st, i) => {
        const done = st.skills.filter((s) => s.competency === "COMPETENT" || s.competency === "ADVANCED").length;
        const real = st.skills.filter((s) => !s.planned).length;
        return (
          <li key={st.id} className="relative pl-12 sm:pl-14">
            {i < stages.length - 1 && <span className="absolute bottom-[-2rem] left-[19px] top-10 w-0.5 bg-border sm:left-[23px]" aria-hidden />}
            <span
              className="absolute left-0 top-0 grid size-10 place-items-center rounded-full font-display text-sm font-bold text-white shadow sm:size-12"
              style={{ backgroundColor: color }}
              aria-hidden
            >
              {i + 1}
            </span>
            <div className="mb-3 min-w-0">
              <h3 className="text-lg font-semibold">{st.title}</h3>
              {st.summary && <p className="text-sm text-muted">{st.summary}</p>}
              <p className="mt-1 text-xs text-muted">
                {done}/{st.skills.length} skills competent
                {real < st.skills.length && ` · ${st.skills.length - real} planned`}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {st.skills.map((s) => (
                <SkillCard key={s.id} s={s} />
              ))}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
