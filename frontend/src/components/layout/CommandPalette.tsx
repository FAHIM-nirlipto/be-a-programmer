import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BookOpen, FileText, FolderKanban, Search, Swords, type LucideIcon } from "lucide-react";
import { trackIcon } from "@/components/roadmap/meta";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { http } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useTracks } from "@/lib/queries";
import type { SearchHit } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface PaletteLink {
  to: string;
  title: string;
  icon: LucideIcon;
}

const HIT_ICON: Record<SearchHit["type"], LucideIcon> = { LESSON: BookOpen, CHALLENGE: Swords, RESOURCE: FileText, PROJECT: FolderKanban };

interface Item extends PaletteLink {
  detail: string;
}

/** Ctrl+K: jump to any page or career path, or search lessons, challenges, projects and guides. */
export function CommandPalette({ open, onOpenChange, pages }: { open: boolean; onOpenChange: (open: boolean) => void; pages: PaletteLink[] }) {
  const t = useT();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="top-[12dvh] max-w-xl translate-y-0 rounded-2xl">
        <DialogTitle className="sr-only">{t("shell.palette.title")}</DialogTitle>
        <DialogDescription className="sr-only">{t("shell.palette.description")}</DialogDescription>
        <PaletteBody pages={pages} close={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function PaletteBody({ pages, close }: { pages: PaletteLink[]; close: () => void }) {
  const t = useT();
  const navigate = useNavigate();
  const tracks = useTracks();
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [active, setActive] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(q.trim()), 200);
    return () => clearTimeout(id);
  }, [q]);
  const search = useQuery({
    queryKey: ["search", debounced],
    queryFn: () => http.get<SearchHit[]>("/search", { q: debounced }),
    enabled: debounced.length >= 2,
    placeholderData: keepPreviousData,
  });

  const needle = q.trim().toLowerCase();
  const matches = (s: string) => s.toLowerCase().includes(needle);
  const items: Item[] = [
    ...pages.filter((p) => matches(p.title)).map((p) => ({ ...p, detail: t("shell.palette.page") })),
    ...(tracks.data ?? [])
      .filter((tk) => matches(tk.title))
      .map((tk) => ({ to: `/roadmaps/${tk.id}`, title: tk.title, icon: trackIcon(tk.icon), detail: t("shell.palette.careerPath") })),
    ...(needle.length >= 2 ? (search.data ?? []) : []).map((h) => ({ to: h.link, title: h.title, icon: HIT_ICON[h.type] ?? FileText, detail: h.context })),
  ];
  const current = Math.min(active, items.length - 1);
  const go = (item?: Item) => {
    if (!item) return;
    navigate(item.to);
    close();
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search className="size-4 shrink-0 text-muted" aria-hidden />
        <input
          autoFocus
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            const move = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
            if (move && items.length) {
              e.preventDefault();
              const next = (current + move + items.length) % items.length;
              setActive(next);
              document.getElementById(`palette-${next}`)?.scrollIntoView({ block: "nearest" });
            } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              go(items[current]);
            }
          }}
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={items.length ? `palette-${current}` : undefined}
          aria-label={t("shell.palette.inputLabel")}
          placeholder={t("shell.palette.placeholder")}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
      </div>
      <ul id="palette-list" role="listbox" aria-label={t("shell.palette.results")} className="max-h-[55dvh] overflow-y-auto p-2">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <li
              key={item.to + item.detail}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === current}
              onMouseMove={() => setActive(i)}
              onClick={() => go(item)}
              className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5", i === current && "bg-accent-soft")}
            >
              <Icon className="size-4 shrink-0 text-muted" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.title}</span>
              <span className="max-w-[45%] shrink-0 truncate text-xs text-muted">{item.detail}</span>
            </li>
          );
        })}
      </ul>
      {items.length === 0 && (
        <p className="px-5 pb-5 text-sm text-muted" role="status">
          {search.isError ? t("shell.palette.unavailable") : search.isFetching || debounced !== q.trim() ? t("shell.palette.searching") : t("shell.palette.nothing", { q: q.trim() })}
        </p>
      )}
    </>
  );
}
