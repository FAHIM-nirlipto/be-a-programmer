import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, HelpCircle, Search, Sparkles, Trophy, X } from "lucide-react";
import { errorMessage, http } from "@/lib/api";
import type { ChallengeSummary, ChallengeType, WeeklyChallenge } from "@/lib/types";
import { useTracks } from "@/lib/queries";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, Segmented, Select, Skeleton } from "@/components/ui/misc";
import { ChallengeCard } from "@/components/challenge/ChallengeCard";
import { CHALLENGE_TYPES, typeMeta } from "@/components/challenge/meta";

type Status = "all" | "unsolved" | "solved";

function WeeklyBanner() {
  const weekly = useQuery({ queryKey: ["challenges", "weekly"], queryFn: () => http.get<WeeklyChallenge>("/challenges/weekly") });
  const c = weekly.data?.challenge;
  if (!c) return null;
  const m = typeMeta(c.type);
  return (
    <div className="glow relative overflow-hidden rounded-3xl bg-gradient-brand p-5 text-white sm:p-6">
      <div className="pointer-events-none absolute -right-8 -top-12 size-44 rounded-full bg-white/10 blur-2xl" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/15">
          <CalendarClock className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">Weekly challenge · {weekly.data?.week} · bonus XP</p>
          <p className="mt-1 font-display text-xl font-bold leading-snug">{c.title}</p>
          <p className="mt-1 line-clamp-2 text-sm text-white/85">{c.objective}</p>
          <p className="mt-2 text-xs text-white/75">
            {m.label} · {c.difficulty} · {c.minutes} min{c.progress.solved ? " · solved ✓" : ""}
          </p>
        </div>
        <Button asChild size="lg" className="bg-white text-[#2a1a7a] hover:bg-white/90">
          <Link to={`/challenges/${c.id}`}>{c.progress.solved ? "Review" : "Take it on"}</Link>
        </Button>
      </div>
    </div>
  );
}

function TypeGuide() {
  const [open, setOpen] = useState(false);
  return (
    <Card className="p-4">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full cursor-pointer items-center gap-2 text-left text-sm font-semibold">
        <HelpCircle className="size-4 text-accent" /> What do the challenge types mean?
        <span className="ml-auto text-xs font-normal text-muted">{open ? "Hide" : "Show"}</span>
      </button>
      {open && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(CHALLENGE_TYPES).map(([k, m]) => {
            const Icon = m.icon;
            return (
              <li key={k} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-strong">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 text-sm">
                  <span className="font-medium">{m.label}</span>
                  <span className="block text-muted">{m.explain}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export default function ChallengesPage() {
  const [params, setParams] = useSearchParams();
  const tracks = useTracks();
  const track = params.get("track") ?? "";
  const type = params.get("type") ?? "";
  const difficulty = params.get("difficulty") ?? "";
  const module = params.get("module") ?? "";
  const status = (params.get("status") as Status | null) ?? "all";
  const q = params.get("q") ?? "";
  const [search, setSearch] = useState(q);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  // Debounce the free-text search into the URL.
  useEffect(() => {
    const id = setTimeout(() => {
      if (search !== q) set("q", search.trim());
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const list = useQuery({
    queryKey: ["challenges", "list", { track, type, difficulty, module, q }],
    queryFn: () => http.get<ChallengeSummary[]>("/challenges", { track, type, difficulty, module, q }),
  });

  const filtered = useMemo(
    () => (list.data ?? []).filter((c) => (status === "solved" ? c.solved : status === "unsolved" ? !c.solved : true)),
    [list.data, status],
  );
  const solvedCount = (list.data ?? []).filter((c) => c.solved).length;
  const moduleTitle = list.data?.find((c) => c.moduleId === module)?.moduleTitle ?? module;
  const anyFilter = !!(track || type || difficulty || module || q || status !== "all");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Practice"
        title="Challenges"
        description="Real problems graded by actually running your code. Every solve builds evidence for your portfolio."
        actions={
          <Button asChild variant="outline">
            <Link to="/debug-lab">
              <Sparkles /> Debugging Lab
            </Link>
          </Button>
        }
      />

      <WeeklyBanner />
      <TypeGuide />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
        <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search challenges..." aria-label="Search challenges" className="pl-9" />
        </div>
        <Select value={track} onChange={(e) => set("track", e.target.value)} aria-label="Track">
          <option value="">All tracks</option>
          {tracks.data?.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </Select>
        <Select value={type} onChange={(e) => set("type", e.target.value)} aria-label="Challenge type">
          <option value="">All types</option>
          <option value="debugging">Debugging (find-bug + missions)</option>
          {(Object.keys(CHALLENGE_TYPES) as ChallengeType[]).map((k) => (
            <option key={k} value={k}>
              {CHALLENGE_TYPES[k].label}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Difficulty"
          size="sm"
          value={difficulty || "any"}
          onChange={(v) => set("difficulty", v === "any" ? "" : v)}
          options={[
            { value: "any", label: "Any level" },
            { value: "easy", label: "Easy" },
            { value: "medium", label: "Medium" },
            { value: "hard", label: "Hard" },
          ]}
        />
        <Segmented<Status>
          label="Status"
          size="sm"
          value={status}
          onChange={(v) => set("status", v === "all" ? "" : v)}
          options={[
            { value: "all", label: "All" },
            { value: "unsolved", label: "Unsolved" },
            { value: "solved", label: "Solved" },
          ]}
        />
        {module && (
          <Badge tone="accent" className="py-1">
            Module: {moduleTitle}
            <button type="button" onClick={() => set("module", "")} aria-label="Clear module filter" className="cursor-pointer">
              <X />
            </button>
          </Badge>
        )}
        {anyFilter && (
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setSearch("");
              setParams(new URLSearchParams(), { replace: true });
            }}
          >
            Clear filters
          </Button>
        )}
        {list.data && (
          <span className="ml-auto text-sm text-muted">
            <Trophy className="mr-1 inline size-4 text-lime" />
            {solvedCount} of {list.data.length} solved
          </span>
        )}
      </div>

      {list.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : list.isError ? (
        <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search />}
            title={status === "unsolved" && (list.data?.length ?? 0) > 0 ? "Everything here is solved - impressive!" : "No challenges match"}
            description="Try another filter, or practise in the Playground."
            action={
              <Button variant="accent" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                Show all challenges
              </Button>
            }
          />
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <li key={c.id} className="min-w-0">
              <ChallengeCard c={c} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
