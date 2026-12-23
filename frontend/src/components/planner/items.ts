import { tr } from "@/lib/i18n";
import type { ScheduledItem } from "@/lib/types";

/** Where a scheduled item leads. */
export function scheduledItemLink(item: Pick<ScheduledItem, "itemType" | "itemId">): string {
  switch (item.itemType) {
    case "CHALLENGE":
      return `/challenges/${item.itemId}`;
    case "PROJECT":
      return `/projects/${item.itemId}`;
    default:
      return `/learn/${item.itemId}`;
  }
}

/** Local date as YYYY-MM-DD (not UTC, so "today" matches the learner's clock). */
export function isoDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

export function formatDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y!, (m ?? 1) - 1, d ?? 1);
  const today = isoDay(new Date());
  const tomorrow = isoDay(addDays(new Date(), 1));
  if (day === today) return tr("grow.planner.today");
  if (day === tomorrow) return tr("grow.planner.tomorrow");
  return date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}
