import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { usePrefs } from "@/stores/prefs";
import { useReader } from "@/stores/reader";

const SENTENCE = "reader-sentence";
const WORD = "reader-word";

function paint(name: string, range: Range | null) {
  // The CSS Custom Highlight API colours text without touching React's DOM. Older browsers only get the block marker.
  if (typeof CSS === "undefined" || !("highlights" in CSS) || typeof Highlight === "undefined") return;
  if (range) CSS.highlights.set(name, new Highlight(range));
  else CSS.highlights.delete(name);
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || !!target.closest("input, textarea, select, [role=dialog]"));
}

/** Connects the player to the page: highlight, scrolling, click-to-read, keys and moving on to the next lesson. */
export function useReaderPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const status = useReader((s) => s.status);
  const segment = useReader((s) => s.segments[s.index]);
  const word = useReader((s) => s.word);
  const follow = useReader((s) => s.follow);
  const autoStart = useReader((s) => s.autoStart);
  const lang = usePrefs((s) => s.lang);
  const active = status !== "idle";

  // The text being read is gone after a page or language change.
  useEffect(() => () => useReader.getState().stop(), [pathname, lang]);

  useEffect(() => {
    if (!autoStart) return;
    if (autoStart !== pathname) navigate(autoStart);
    // If the next page never gets ready (error, learner moved on), do not start talking much later.
    const timer = setTimeout(() => useReader.getState().clearAutoStart(), 15_000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  useEffect(() => {
    if (!segment || !active) return;
    const el = segment.el;
    const range = segment.range(0, segment.text.length);
    el?.setAttribute("data-reading", range ? "text" : "block");
    paint(SENTENCE, range);
    return () => {
      el?.removeAttribute("data-reading");
      paint(SENTENCE, null);
    };
  }, [segment, active]);

  useEffect(() => {
    if (!segment || !word) return;
    paint(WORD, segment.range(word[0], word[1]));
    return () => paint(WORD, null);
  }, [segment, word]);

  useEffect(() => {
    if (!segment?.el || status !== "playing" || !follow || !segment.el.closest("#main")) return;
    const box = (segment.range(0, segment.text.length) ?? segment.el).getBoundingClientRect?.();
    if (!box || (box.top > 90 && box.bottom < window.innerHeight - 160)) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: box.top - window.innerHeight * 0.3, behavior: calm ? "auto" : "smooth" });
  }, [segment, status, follow]);

  useEffect(() => {
    if (!active) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest("a, button, input, textarea, select, pre") || window.getSelection()?.isCollapsed === false) return;
      const index = useReader.getState().segments.findIndex(
        (s) =>
          s.el?.contains(target) &&
          Array.from(s.range(0, s.text.length)?.getClientRects() ?? []).some(
            (r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 3 && e.clientY <= r.bottom + 3,
          ),
      );
      if (index >= 0) useReader.getState().jump(index);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      const { toggle, jump, index } = useReader.getState();
      const key = e.key.toLowerCase();
      if (key === "k") toggle();
      else if (key === "j") jump(index - 1);
      else if (key === "l") jump(index + 1);
      else return;
      e.preventDefault();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [active]);
}
