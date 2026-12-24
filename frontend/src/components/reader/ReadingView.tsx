import { useEffect, useState, type CSSProperties } from "react";
import { ALargeSmall, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented, Switch } from "@/components/ui/misc";
import { useT } from "@/lib/i18n";
import { usePrefs, type Spacing, type TextSize } from "@/stores/prefs";

const SCALE: Record<TextSize, number> = { s: 0.92, m: 1, l: 1.15, xl: 1.32 };

/** Style for the wrapper (class `reading`) around long texts. */
export function useReadingStyle() {
  const size = usePrefs((s) => s.textSize);
  const spacing = usePrefs((s) => s.spacing);
  return { "--read-scale": SCALE[size], "--read-leading": spacing === "wide" ? 1.2 : 1 } as CSSProperties;
}

/** "Reading view" button with text size, line spacing and focus mode. */
export function ReadingOptions({ withFocus = false }: { withFocus?: boolean }) {
  const t = useT();
  const { textSize, setTextSize, spacing, setSpacing, focus, setFocus } = usePrefs();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <ALargeSmall /> {t("reader.display")}
      </Button>
      {open && (
        <div className="flex w-full flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-border bg-surface p-3.5 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium">{t("reader.textSize")}</span>
            <Segmented<TextSize>
              label={t("reader.textSize")}
              size="sm"
              value={textSize}
              onChange={setTextSize}
              options={(["s", "m", "l", "xl"] as const).map((v) => ({ value: v, label: v.toUpperCase() }))}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium">{t("reader.spacing")}</span>
            <Segmented<Spacing>
              label={t("reader.spacing")}
              size="sm"
              value={spacing}
              onChange={setSpacing}
              options={[
                { value: "normal", label: t("reader.spacingNormal") },
                { value: "wide", label: t("reader.spacingWide") },
              ]}
            />
          </div>
          {withFocus && (
            <label className="flex cursor-pointer items-center gap-2" title={t("reader.focusHint")}>
              <span className="font-medium">{t("reader.focus")}</span>
              <Switch checked={focus} onCheckedChange={setFocus} />
            </label>
          )}
        </div>
      )}
    </>
  );
}

/** Way out of focus mode: a visible button and Esc. Rendered by the app shell. */
export function FocusExit() {
  const t = useT();
  const setFocus = usePrefs((s) => s.setFocus);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Esc first closes an open mentor or dialog.
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("[role=dialog]")) setFocus(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [setFocus]);
  return (
    <Button variant="secondary" size="sm" onClick={() => setFocus(false)} className="fixed right-4 top-4 z-40 border border-border">
      <Minimize2 /> {t("reader.focusExit")}
    </Button>
  );
}
