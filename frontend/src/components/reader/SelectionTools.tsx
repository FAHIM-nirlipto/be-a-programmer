import { useEffect, useState } from "react";
import { Bot, Volume2 } from "lucide-react";
import { useT } from "@/lib/i18n";
import { textSegments } from "@/lib/reader/segments";
import { speechSupported } from "@/lib/reader/voices";
import { useMentor } from "@/stores/mentor";
import { usePrefs } from "@/stores/prefs";
import { useReader } from "@/stores/reader";

const MAX_QUOTE = 1500;

/** Small toolbar above selected lesson text: hear it, or ask the mentor about it. */
export function SelectionTools() {
  const t = useT();
  const [pick, setPick] = useState<{ text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const read = () => {
      const sel = window.getSelection();
      const text = sel?.toString().trim() ?? "";
      const node = sel?.anchorNode;
      const host = node instanceof Element ? node : node?.parentElement;
      if (!sel || sel.isCollapsed || text.length < 2 || !host?.closest("[data-read]")) return setPick(null);
      const box = sel.getRangeAt(0).getBoundingClientRect();
      setPick({
        text,
        x: Math.max(120, Math.min(window.innerWidth - 120, box.left + box.width / 2)),
        y: box.top > 120 ? box.top - 48 : Math.min(window.innerHeight - 60, box.bottom + 10),
      });
    };
    // The browser clears a selection just after pointerup when the click was inside it.
    const later = () => setTimeout(read, 0);
    const hide = () => setPick(null);
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.shiftKey || e.key === "Shift" || e.key === "Escape") read();
    };
    document.addEventListener("pointerup", later);
    document.addEventListener("keyup", onKeyUp);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      document.removeEventListener("pointerup", later);
      document.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("scroll", hide);
    };
  }, []);

  if (!pick) return null;
  const done = () => {
    window.getSelection()?.removeAllRanges();
    setPick(null);
  };
  const button = "inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold hover:bg-bg/15 [&_svg]:size-4";
  return (
    <div
      role="toolbar"
      aria-label={t("reader.selection")}
      className="fixed z-50 flex -translate-x-1/2 rounded-full bg-fg p-1 text-bg shadow-xl"
      style={{ left: pick.x, top: pick.y }}
      onMouseDown={(e) => e.preventDefault()}
    >
      {speechSupported() && (
        <button
          type="button"
          className={button}
          onClick={() => {
            void useReader.getState().start({ key: "selection", title: t("reader.selection"), segments: textSegments(pick.text) });
            done();
          }}
        >
          <Volume2 aria-hidden /> {t("reader.selectionListen")}
        </button>
      )}
      <button
        type="button"
        className={button}
        onClick={() => {
          useMentor.getState().ask(t("reader.selectionPrompt", { text: pick.text.slice(0, MAX_QUOTE) }));
          usePrefs.getState().setMentorOpen(true);
          done();
        }}
      >
        <Bot aria-hidden /> {t("reader.selectionAsk")}
      </button>
    </div>
  );
}
