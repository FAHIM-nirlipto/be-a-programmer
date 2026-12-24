import { useEffect, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { usePrefs } from "@/stores/prefs";

export interface Heading {
  id: string;
  text: string;
}

function slug(text: string, used: Set<string>) {
  let base =
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "section";
  let s = base;
  let n = 2;
  while (used.has(s)) s = `${base}-${n++}`;
  used.add(s);
  base = s;
  return base;
}

/**
 * Collects the rendered `h2` sections of the lesson body (after Markdown rendering, so headings inside code blocks
 * never leak in), gives them ids for deep links and tracks which one is on screen.
 */
export function useSectionOutline(container: RefObject<HTMLElement | null>, key: string) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const used = new Set<string>();
    const nodes = Array.from(el.querySelectorAll<HTMLHeadingElement>(".prose-lesson > h2"));
    const hs = nodes.map((h) => {
      const id = h.id || `sec-${slug(h.textContent ?? "", used)}`;
      h.id = id;
      return { id, text: h.textContent ?? "" };
    });
    setHeadings(hs);
    if (typeof IntersectionObserver === "undefined" || nodes.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    nodes.forEach((n) => obs.observe(n));
    return () => obs.disconnect();
  }, [container, key]);
  return { headings, active };
}

export function Outline({ headings, active, extra }: { headings: Heading[]; active: string | null; extra: Heading[] }) {
  const t = useT();
  const all = [...headings, ...extra];
  if (all.length === 0) return null;
  return (
    <nav aria-label={t("learn.outline.title")} className="text-sm">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{t("learn.outline.title")}</p>
      <ul className="space-y-0.5 border-l border-border">
        {all.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(h.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                history.replaceState(null, "", `#${h.id}`);
              }}
              className={cn(
                "-ml-px block border-l-2 py-1 pl-3 leading-5 transition-colors",
                active === h.id ? "border-accent font-medium text-fg" : "border-transparent text-muted hover:text-fg",
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Thin bar under the top bar showing how far the learner has read. */
export function ReadingProgress() {
  const [p, setP] = useState(0);
  const focus = usePrefs((s) => s.focus);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <div className={cn("pointer-events-none fixed inset-x-0 z-20 h-0.5", focus ? "top-0" : "top-16 lg:left-64")} aria-hidden>
      <div className="h-full bg-gradient-brand transition-[width] duration-150" style={{ width: `${p}%` }} />
    </div>
  );
}
