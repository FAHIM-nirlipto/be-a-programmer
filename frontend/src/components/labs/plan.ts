/** Critical path method on a small project, and RICE ranking. Pure functions: the labs only draw the result. */

export interface Task {
  id: string;
  days: number;
  after: string[];
}

export interface Scheduled extends Task {
  start: number;
  finish: number;
  /** How many days the task can slip before the whole project finishes later. */
  slack: number;
}

export const DEADLINE = 34;

/** Every task is listed after the tasks it waits for. */
export const PROJECT: Task[] = [
  { id: "requirements", days: 5, after: [] },
  { id: "design", days: 6, after: ["requirements"] },
  { id: "database", days: 4, after: ["requirements"] },
  { id: "api", days: 10, after: ["database"] },
  { id: "screens", days: 8, after: ["design"] },
  { id: "payment", days: 5, after: ["api"] },
  { id: "testing", days: 6, after: ["screens", "payment"] },
  { id: "launch", days: 2, after: ["testing"] },
];

export function schedule(tasks: Task[]): { tasks: Scheduled[]; finish: number } {
  const finishOf = new Map<string, number>();
  for (const t of tasks) finishOf.set(t.id, Math.max(0, ...t.after.map((id) => finishOf.get(id)!)) + t.days);
  const end = Math.max(0, ...finishOf.values());
  const latest = new Map<string, number>(tasks.map((t) => [t.id, end]));
  for (const t of [...tasks].reverse()) {
    for (const id of t.after) latest.set(id, Math.min(latest.get(id)!, latest.get(t.id)! - t.days));
  }
  return {
    finish: end,
    tasks: tasks.map((t) => {
      const finish = finishOf.get(t.id)!;
      return { ...t, start: finish - t.days, finish, slack: latest.get(t.id)! - finish };
    }),
  };
}

export interface Feature {
  id: string;
  /** People reached per month. */
  reach: number;
  /** 3 massive, 2 high, 1 medium, 0.5 low, 0.25 minimal. */
  impact: number;
  /** Percent. */
  confidence: number;
  /** Person-weeks. */
  effort: number;
  /** Has to be done whatever the score says, for example because of a law. */
  must: boolean;
}

export const FEATURES: Feature[] = [
  { id: "wallet", reach: 4000, impact: 2, confidence: 80, effort: 4, must: false },
  { id: "tracking", reach: 3000, impact: 1, confidence: 100, effort: 2, must: false },
  { id: "aiChat", reach: 5000, impact: 2, confidence: 50, effort: 8, must: false },
  { id: "invoice", reach: 300, impact: 0.5, confidence: 100, effort: 4, must: false },
  { id: "darkMode", reach: 2000, impact: 0.25, confidence: 80, effort: 1, must: false },
];

export const rice = (f: Feature) => Math.round((f.reach * f.impact * (f.confidence / 100)) / f.effort);

/** Required work first, then by score. A feature that no longer fits is skipped, a smaller one below it may still fit. */
export function plan(features: Feature[], capacity: number) {
  let left = capacity;
  const items = features
    .map((f) => ({ ...f, score: rice(f) }))
    .sort((a, b) => Number(b.must) - Number(a.must) || b.score - a.score)
    .map((f) => {
      const fits = f.effort <= left;
      if (fits) left -= f.effort;
      return { ...f, fits };
    });
  return { items, used: capacity - left };
}
