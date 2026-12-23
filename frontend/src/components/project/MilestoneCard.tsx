import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { useT } from "@/lib/i18n";
import type { Milestone } from "@/lib/types";
import { cn } from "@/lib/utils";
import { InlineCode } from "./InlineCode";

/**
 * One milestone as a SELF-ASSESSED acceptance checklist. Ticking an item saves immediately; notes are saved with the
 * "Save notes" button. The milestone completes when every item is ticked.
 */
export function MilestoneCard({
  milestone,
  index,
  disabled,
  saving,
  onSave,
}: {
  milestone: Milestone;
  index: number;
  disabled: boolean;
  saving: boolean;
  onSave: (checked: number[], notes: string) => void;
}) {
  const t = useT();
  const [checked, setChecked] = useState<number[]>(milestone.checked);
  const [notes, setNotes] = useState(milestone.notes ?? "");
  useEffect(() => setChecked(milestone.checked), [milestone.checked]);
  useEffect(() => setNotes(milestone.notes ?? ""), [milestone.notes]);

  const toggle = (i: number) => {
    const next = checked.includes(i) ? checked.filter((x) => x !== i) : [...checked, i].sort((a, b) => a - b);
    setChecked(next);
    onSave(next, notes);
  };
  const notesDirty = notes !== (milestone.notes ?? "");
  const total = milestone.acceptance.length;

  return (
    <li
      className={cn(
        "rounded-2xl border p-4 transition-colors",
        milestone.completed ? "border-success/40 bg-success-soft/40" : "border-border bg-surface",
      )}
    >
      <div className="flex flex-wrap items-start gap-2">
        {milestone.completed ? (
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
        ) : (
          <Circle className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
        )}
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">
            {t("projects.milestone.heading", { n: index + 1, title: milestone.title })}
          </h3>
          {milestone.description && <p className="text-[13px] text-muted">{milestone.description}</p>}
        </div>
        <Badge tone={milestone.completed ? "success" : "neutral"}>
          {checked.length}/{total} {milestone.completed ? t("projects.milestone.doneSuffix") : ""}
        </Badge>
      </div>
      <fieldset className="mt-3" disabled={disabled}>
        <legend className="sr-only">{t("projects.milestone.legend", { title: milestone.title })}</legend>
        <ul className="space-y-1.5">
          {milestone.acceptance.map((a, i) => {
            const id = `${milestone.id}-acc-${i}`;
            return (
              <li key={i} className="flex items-start gap-2.5">
                <input
                  id={id}
                  type="checkbox"
                  checked={checked.includes(i)}
                  onChange={() => toggle(i)}
                  className="mt-1 size-4 shrink-0 cursor-pointer accent-[var(--color-accent)] disabled:cursor-not-allowed"
                />
                <label htmlFor={id} className={cn("cursor-pointer text-sm", checked.includes(i) && "text-muted line-through decoration-muted/50")}>
                  <InlineCode text={a} />
                </label>
              </li>
            );
          })}
        </ul>
        <div className="mt-3">
          <label htmlFor={`${milestone.id}-notes`} className="text-xs font-semibold text-muted">
            {t("projects.milestone.notesLabel")}
          </label>
          <Textarea
            id={`${milestone.id}-notes`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={4000}
            className="mt-1 min-h-16 text-sm"
            placeholder={t("projects.milestone.notesPlaceholder")}
          />
          {notesDirty && (
            <Button size="sm" variant="outline" className="mt-2" loading={saving} onClick={() => onSave(checked, notes)}>
              {t("projects.milestone.saveNotes")}
            </Button>
          )}
        </div>
      </fieldset>
    </li>
  );
}
