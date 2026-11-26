import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FolderGit2,
  HardDrive,
  ListTodo,
  PartyPopper,
  Play,
} from "lucide-react";
import { BookmarkButton } from "@/components/library/BookmarkButton";
import { Markdown } from "@/components/Markdown";
import { openMentor } from "@/components/mentor/modes";
import { CopyBlock } from "@/components/project/CopyBlock";
import { LEVEL_TONE, STATUS_LABEL, capitalize } from "@/components/project/levels";
import { InlineCode } from "@/components/project/InlineCode";
import { MilestoneCard } from "@/components/project/MilestoneCard";
import { showReward, useProgressInvalidation } from "@/components/reward";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ErrorState, ProgressBar, Select, Skeleton } from "@/components/ui/misc";
import { ApiError, download, errorMessage, http } from "@/lib/api";
import type { ProjectDetail, Reward } from "@/lib/types";
import { useMentor } from "@/stores/mentor";

interface MilestoneResult {
  project: ProjectDetail;
  reward: Reward;
  projectCompleted: boolean;
}

function Section({ id, title, icon, children }: { id: string; title: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24">
      <h2 id={id} className="mb-3 flex items-center gap-2 text-lg font-semibold [&_svg]:size-5 [&_svg]:text-accent">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {items.map((x) => (
        <li key={x} className="flex gap-2">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
          <span className="min-w-0"><InlineCode text={x} /></span>
        </li>
      ))}
    </ul>
  );
}

function schemaLabel(schema: string) {
  if (/create\s+table/i.test(schema)) return "sql schema";
  if (/^\s*[\w.-]*\.json\b|^\s*[{[]/m.test(schema)) return "data model (json)";
  return "schema";
}

export default function ProjectPage() {
  const { projectId = "" } = useParams();
  const qc = useQueryClient();
  const invalidate = useProgressInvalidation();
  const setContext = useMentor((s) => s.setContext);
  const key = ["project", projectId];
  const q = useQuery({ queryKey: key, queryFn: () => http.get<ProjectDetail>(`/projects/${projectId}`) });
  const [impl, setImpl] = useState("");
  const [repo, setRepo] = useState("");
  const [savingMilestone, setSavingMilestone] = useState<string | null>(null);

  useEffect(() => setContext({}), [setContext, projectId]);
  useEffect(() => {
    if (!q.data) return;
    setImpl(q.data.implementation ?? q.data.implementations[0]?.stack ?? "");
    setRepo(q.data.repoUrl ?? "");
  }, [q.data]);

  const apply = (d: ProjectDetail) => {
    qc.setQueryData(key, d);
    void qc.invalidateQueries({ queryKey: ["projects"] });
  };

  const start = useMutation({
    mutationFn: () => http.post<ProjectDetail>(`/projects/${projectId}/start`, { implementation: impl || undefined }),
    onSuccess: (d) => {
      const first = q.data?.status === "NOT_STARTED";
      apply(d);
      invalidate();
      toast.success(first ? "Project started - good luck! Tackle milestone 1 first." : "Implementation updated");
    },
  });

  const saveRepo = useMutation({
    mutationFn: () => http.put<ProjectDetail>(`/projects/${projectId}`, { repoUrl: repo.trim() }),
    onSuccess: (d) => {
      apply(d);
      invalidate();
      toast.success("Repository link saved");
    },
  });

  const milestone = useMutation({
    mutationFn: (v: { id: string; checked: number[]; notes: string }) =>
      http.put<MilestoneResult>(`/projects/${projectId}/milestones/${v.id}`, { checked: v.checked, notes: v.notes || null }),
    onMutate: (v) => setSavingMilestone(v.id),
    onSettled: () => setSavingMilestone(null),
    onSuccess: (res, v) => {
      const before = q.data?.milestones.find((m) => m.id === v.id);
      const after = res.project.milestones.find((m) => m.id === v.id);
      apply(res.project);
      showReward(res.reward);
      invalidate();
      if (res.projectCompleted && res.project.status === "COMPLETED" && q.data?.status !== "COMPLETED") {
        toast.success("Project complete! It now appears on your portfolio.", { icon: <PartyPopper className="size-4" />, duration: 6000 });
      } else if (after?.completed && !before?.completed) {
        toast.success(`Milestone done: ${after.title}`, { icon: <CheckCircle2 className="size-4" /> });
      }
    },
  });

  if (q.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    );
  }
  if (q.isError || !q.data) {
    const notFound = q.error instanceof ApiError && q.error.status === 404;
    return (
      <div>
        <ErrorState message={notFound ? "This project does not exist." : errorMessage(q.error)} onRetry={notFound ? undefined : () => void q.refetch()} />
        <div className="text-center">
          <Button asChild variant="link">
            <Link to="/projects">Back to all projects</Link>
          </Button>
        </div>
      </div>
    );
  }

  const d = q.data;
  const p = d.project;
  const started = d.status !== "NOT_STARTED";
  const done = d.milestones.filter((m) => m.completed).length;
  const st = STATUS_LABEL[d.status] ?? STATUS_LABEL.NOT_STARTED!;
  const askSupervisor = () =>
    openMentor({
      mode: "PROJECT_SUPERVISOR",
      fresh: true,
      context: {},
      question: started
        ? `I'm working on the project "${p.title}" (${p.level}, ${done}/${d.milestones.length} milestones done). Help me plan my next milestone and check my scope.`
        : `I'm about to start the project "${p.title}" (${p.level}, about ${p.hours} hours). How should I plan it and what should I build first?`,
    });

  return (
    <div>
      <Link to="/projects" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> All projects
      </Link>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge tone={LEVEL_TONE[p.level] ?? "neutral"}>{capitalize(p.level)}</Badge>
            <Badge tone={st.tone}>{st.label}</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <Clock className="size-3.5" aria-hidden /> about {p.hours} hours
            </span>
          </div>
          <h1 className="text-2xl font-bold sm:text-3xl">{p.title}</h1>
          <p className="mt-1.5 max-w-3xl text-[15px] text-muted">{p.summary}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <BookmarkButton itemType="PROJECT" itemId={p.id} />
          <Button variant="accent" size="sm" onClick={askSupervisor}>
            <Bot /> Ask the project supervisor
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-8">
          <Section id="scenario" title="The scenario">
            <Card className="bg-surface-2/50">
              <Markdown className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{p.scenario.trim()}</Markdown>
            </Card>
          </Section>

          <Section id="requirements" title="Requirements">
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="min-w-0">
                <CardTitle className="mb-2 text-sm">Functional</CardTitle>
                <Bullets items={p.functional} />
              </Card>
              <Card className="min-w-0">
                <CardTitle className="mb-2 text-sm">Non-functional</CardTitle>
                <Bullets items={p.nonFunctional} />
              </Card>
            </div>
          </Section>

          {p.architecture && (
            <Section id="architecture" title="Architecture">
              <Markdown>{p.architecture}</Markdown>
            </Section>
          )}

          {p.schema && (
            <Section id="schema" title="Suggested schema">
              <CopyBlock code={p.schema} label={schemaLabel(p.schema)} />
            </Section>
          )}

          {p.api.length > 0 && (
            <Section id="api" title="API">
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="px-3 py-2">Method</th>
                      <th className="px-3 py-2">Path</th>
                      <th className="px-3 py-2">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.api.map((a) => (
                      <tr key={a.method + a.path} className="border-t border-border align-top">
                        <td className="px-3 py-2">
                          <Badge tone={a.method === "GET" ? "info" : a.method === "DELETE" ? "danger" : "accent"} className="font-mono">
                            {a.method}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 font-mono text-[13px]">{a.path}</td>
                        <td className="px-3 py-2 text-muted">{a.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          <Section id="tasks" title="Development tasks" icon={<ListTodo />}>
            <ol className="space-y-2 text-sm">
              {p.tasks.map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">{i + 1}</span>
                  <span className="min-w-0 pt-0.5"><InlineCode text={t} /></span>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="milestones" title="Milestones" icon={<ClipboardCheck />}>
            <div className="mb-3 rounded-xl border border-info/30 bg-info-soft px-3 py-2 text-[13px] text-info">
              <b>Self-assessed.</b> Nobody grades these automatically - tick an acceptance item only when your project really meets
              it. A milestone completes when all its items are ticked.
            </div>
            {!started && (
              <p className="mb-3 text-sm text-muted">Start the project (on the right) to track your milestones.</p>
            )}
            <ol className="space-y-3">
              {d.milestones.map((m, i) => (
                <MilestoneCard
                  key={m.id}
                  milestone={m}
                  index={i}
                  disabled={!started || (milestone.isPending && savingMilestone !== m.id)}
                  saving={savingMilestone === m.id}
                  onSave={(checked, notes) => milestone.mutate({ id: m.id, checked, notes })}
                />
              ))}
            </ol>
          </Section>

          {p.readme && (
            <Section id="readme" title="README template">
              <Card className="min-w-0">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-muted">A starting point for your repository README - fill in the blanks.</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void download(`/projects/${p.id}/readme`, `${p.id}-README.md`).catch((e) => toast.error(errorMessage(e)))}
                  >
                    <Download /> Download README.md
                  </Button>
                </div>
                <details>
                  <summary className="cursor-pointer text-sm font-semibold">Preview</summary>
                  <Markdown className="mt-3">{p.readme}</Markdown>
                </details>
              </Card>
            </Section>
          )}

          {p.reviewChecklist.length > 0 && (
            <Section id="review" title="Final review checklist" icon={<CheckCircle2 />}>
              <Card>
                <p className="mb-2 text-sm text-muted">Before you call it finished (and before an interviewer looks at it):</p>
                <Bullets items={p.reviewChecklist} />
                <Button size="sm" variant="secondary" className="mt-4" onClick={() => openMentor({ mode: "CODE_REVIEWER", fresh: true, context: {}, question: `I finished "${p.title}". Walk me through a final review using this checklist: ${p.reviewChecklist.join("; ")}` })}>
                  <Bot /> Review it with the mentor
                </Button>
              </Card>
            </Section>
          )}
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <CardTitle>Your progress</CardTitle>
            <div className="mt-3 flex justify-between text-sm">
              <span className="text-muted">Milestones (self-assessed)</span>
              <span className="font-semibold">
                {done}/{d.milestones.length}
              </span>
            </div>
            <ProgressBar className="mt-1.5" value={d.milestones.length ? (done / d.milestones.length) * 100 : 0} label="Milestone progress" />

            {d.implementations.length > 0 && (
              <div className="mt-4">
                <label htmlFor="impl" className="text-xs font-semibold text-muted">
                  Implementation stack
                </label>
                <Select id="impl" value={impl} onChange={(e) => setImpl(e.target.value)} className="mt-1 h-10 text-sm">
                  {d.implementations.map((i) => (
                    <option key={i.stack} value={i.stack}>
                      {i.stack}
                    </option>
                  ))}
                </Select>
              </div>
            )}
            {!started ? (
              <Button variant="accent" className="mt-4 w-full" loading={start.isPending} onClick={() => start.mutate()}>
                <Play /> Start project
              </Button>
            ) : (
              impl !== (d.implementation ?? "") && (
                <Button variant="outline" size="sm" className="mt-3 w-full" loading={start.isPending} onClick={() => start.mutate()}>
                  Switch to this stack
                </Button>
              )
            )}

            {started && (
              <form
                className="mt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  saveRepo.mutate();
                }}
              >
                <label htmlFor="repo" className="text-xs font-semibold text-muted">
                  Repository URL
                </label>
                <div className="mt-1 flex gap-2">
                  <Input
                    id="repo"
                    type="url"
                    inputMode="url"
                    placeholder="https://github.com/you/project"
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                    className="h-10 min-w-0 text-sm"
                  />
                  <Button type="submit" size="sm" className="h-10" loading={saveRepo.isPending} disabled={repo === (d.repoUrl ?? "")}>
                    Save
                  </Button>
                </div>
                {d.repoUrl && (
                  <a href={d.repoUrl} target="_blank" rel="noreferrer noopener" className="mt-1.5 inline-flex items-center gap-1 text-xs text-accent-strong hover:underline">
                    <FolderGit2 className="size-3.5" /> Open repository
                  </a>
                )}
              </form>
            )}
          </Card>

          {d.implementations.length > 0 && (
            <Card>
              <CardTitle>Implementations</CardTitle>
              <ul className="mt-2 space-y-4">
                {d.implementations.map((i) => (
                  <li key={i.stack} className="min-w-0">
                    <p className="text-sm font-semibold">{i.stack}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      {i.availableLocally ? (
                        <Badge tone="success">
                          <HardDrive /> Available in this repo
                        </Badge>
                      ) : (
                        <Badge tone="neutral">Build it yourself</Badge>
                      )}
                      {i.path && <code className="break-all text-xs text-muted">{i.path}</code>}
                    </div>
                    {i.run && <CopyBlock code={i.run} label="run commands" />}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
