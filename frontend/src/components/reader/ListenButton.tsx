import { Pause, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { translate, useT } from "@/lib/i18n";
import { collectSegments, hasBangla } from "@/lib/reader/segments";
import { speechSupported } from "@/lib/reader/voices";
import { cn } from "@/lib/utils";
import { useReader } from "@/stores/reader";

/** Starts reading the given elements. The announcements for code follow the language of the content, not of the menus. */
export function readElements(source: { key: string; title: string; nextUrl?: string | null }, elements: HTMLElement[]) {
  const lang = elements.some((e) => hasBangla(e.textContent ?? "")) ? "bn" : "en";
  const segments = collectSegments(elements, { code: translate(lang, "reader.codeBlock"), diagram: translate(lang, "reader.diagramBlock") });
  return useReader.getState().start({ ...source, segments });
}

/** The parts of the current page marked with `data-read`, in page order. */
export function pageElements(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("#main [data-read]"));
}

export function ListenButton({
  source,
  elements = pageElements,
  nextUrl,
  title,
  compact = false,
  className,
}: {
  source: string;
  title: string;
  elements?: () => HTMLElement[];
  nextUrl?: string | null;
  /** Icon only, for chat messages and questions. */
  compact?: boolean;
  className?: string;
}) {
  const t = useT();
  const status = useReader((s) => (s.key === source ? s.status : "idle"));
  if (!speechSupported()) return null;
  const label = status === "playing" ? t("reader.pause") : status === "paused" ? t("reader.resume") : t("reader.listen");
  const onClick = () => {
    if (status === "idle") void readElements({ key: source, title, nextUrl }, elements());
    else useReader.getState().toggle();
  };
  return (
    <Button
      type="button"
      variant={compact ? "ghost" : "outline"}
      size={compact ? "icon-sm" : "sm"}
      onClick={onClick}
      aria-label={compact ? `${label}: ${title}` : undefined}
      title={compact ? label : undefined}
      className={cn(status !== "idle" && "text-accent-strong", className)}
    >
      {status === "playing" ? <Pause /> : <Volume2 />}
      {!compact && label}
    </Button>
  );
}
