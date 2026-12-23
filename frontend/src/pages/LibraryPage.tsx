import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Bookmark, BookOpen, FileText, FolderKanban, Library, Search, Swords, X } from "lucide-react";
import { CATEGORIES, LANGUAGES, categoryLabel } from "@/components/library/categories";
import { useBookmarks } from "@/components/library/BookmarkButton";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardTitle, PageHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, Select, Skeleton } from "@/components/ui/misc";
import { errorMessage, http } from "@/lib/api";
import { useT, type MessageKey } from "@/lib/i18n";
import { useTracks } from "@/lib/queries";
import type { BookmarkView, ResourceSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

const BOOKMARK_ICON: Record<BookmarkView["itemType"], typeof BookOpen> = {
  LESSON: BookOpen,
  RESOURCE: FileText,
  CHALLENGE: Swords,
  PROJECT: FolderKanban,
};

const BOOKMARK_TYPE_KEY: Record<BookmarkView["itemType"], MessageKey> = {
  LESSON: "projects.library.typeLesson",
  RESOURCE: "projects.library.typeResource",
  CHALLENGE: "projects.library.typeChallenge",
  PROJECT: "projects.library.typeProject",
};

function Bookmarks() {
  const t = useT();
  const list = useBookmarks();
  return (
    <Card className="min-w-0">
      <div className="flex items-center gap-2">
        <Bookmark className="size-4 text-accent" aria-hidden />
        <CardTitle className="text-sm">{t("projects.library.yourBookmarks")}</CardTitle>
      </div>
      {list.isLoading && <Skeleton className="mt-3 h-20" />}
      {list.isError && <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />}
      {list.data?.length === 0 && (
        <p className="mt-2 text-sm text-muted">{t("projects.library.noBookmarks")}</p>
      )}
      <ul className="mt-2 space-y-0.5">
        {list.data?.map((b) => {
          const Icon = BOOKMARK_ICON[b.itemType] ?? FileText;
          return (
            <li key={b.id}>
              <Link to={b.link} className="flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-surface-2">
                <Icon className="size-4 shrink-0 text-muted" aria-hidden />
                <span className="truncate">{b.title}</span>
                <span className="ml-auto shrink-0 text-[10px] font-semibold uppercase tracking-wide text-muted">{BOOKMARK_TYPE_KEY[b.itemType] ? t(BOOKMARK_TYPE_KEY[b.itemType]) : b.itemType.toLowerCase()}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default function LibraryPage() {
  const t = useT();
  const tracks = useTracks();
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState("");
  const [track, setTrack] = useState("");
  const [language, setLanguage] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setDebounced(q.trim()), 250);
    return () => clearTimeout(id);
  }, [q]);

  const filters = { q: debounced, category, track, language };
  const resources = useQuery({
    queryKey: ["resources", filters],
    queryFn: () => http.get<ResourceSummary[]>("/resources", filters),
    placeholderData: (prev) => prev,
  });
  const anyFilter = !!(debounced || category || track || language);
  const trackTitle = useMemo(() => new Map(tracks.data?.map((tk) => [tk.id, tk.title]) ?? []), [tracks.data]);
  const clear = () => {
    setQ("");
    setCategory("");
    setTrack("");
    setLanguage("");
  };

  return (
    <div>
      <PageHeader
        eyebrow={t("nav.groupGrow")}
        title={t("projects.library.title")}
        description={t("projects.library.description")}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/coverage">
              <BarChart3 /> {t("projects.library.coverageButton")}
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input
              type="search"
              aria-label={t("projects.library.searchLabel")}
              placeholder={t("projects.library.searchPlaceholder")}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-10"
            />
          </div>

          <div role="group" aria-label={t("projects.library.category")} className="mt-4 flex flex-wrap gap-1.5">
            {[{ id: "", label: t("projects.library.all") }, ...CATEGORIES.map((c) => ({ id: c.id, label: t(c.labelKey) }))].map((c) => (
              <button
                key={c.id || "all"}
                type="button"
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  category === c.id ? "border-accent bg-accent-soft text-accent-strong" : "border-border bg-surface text-muted hover:text-fg",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div>
              <label htmlFor="lib-track" className="sr-only">
                {t("projects.track")}
              </label>
              <Select id="lib-track" value={track} onChange={(e) => setTrack(e.target.value)} className="h-10 text-sm">
                <option value="">{t("projects.allTracks")}</option>
                {tracks.data?.map((tk) => (
                  <option key={tk.id} value={tk.id}>
                    {tk.title}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="lib-language" className="sr-only">
                {t("projects.library.language")}
              </label>
              <Select id="lib-language" value={language} onChange={(e) => setLanguage(e.target.value)} className="h-10 text-sm">
                <option value="">{t("projects.library.allLanguages")}</option>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="mt-3 flex min-h-6 items-center justify-between text-sm text-muted">
            <span aria-live="polite">{resources.data ? t(resources.data.length === 1 ? "projects.library.countOne" : "projects.library.countOther", { n: resources.data.length }) : ""}</span>
            {anyFilter && (
              <button type="button" onClick={clear} className="inline-flex cursor-pointer items-center gap-1 hover:text-fg">
                <X className="size-3.5" /> {t("projects.clearFilters")}
              </button>
            )}
          </div>

          <div className="mt-3">
            {resources.isLoading && (
              <div className="grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            )}
            {resources.isError && <ErrorState message={errorMessage(resources.error)} onRetry={() => void resources.refetch()} />}
            {resources.data?.length === 0 && (
              <EmptyState
                icon={<Library />}
                title={t("projects.library.emptyTitle")}
                description={t("projects.library.emptyDescription")}
                action={
                  <Button variant="outline" onClick={clear}>
                    {t("projects.clearFilters")}
                  </Button>
                }
              />
            )}
            <ul className={cn("grid gap-3 sm:grid-cols-2", resources.isFetching && "opacity-70")}>
              {resources.data?.map((r) => (
                <li key={r.id} className="min-w-0">
                  <Link
                    to={`/library/${r.id}`}
                    className="flex h-full flex-col rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Badge tone="accent" className="self-start">
                      {categoryLabel(r.category)}
                    </Badge>
                    <span className="mt-2 font-semibold">{r.title}</span>
                    <span className="mt-1 line-clamp-2 text-[13px] text-muted">{r.summary}</span>
                    <span className="mt-auto flex flex-wrap gap-1 pt-3">
                      {r.languages
                        .filter((l) => l !== "text")
                        .map((l) => (
                          <span key={l} className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-muted">
                            {l}
                          </span>
                        ))}
                      {r.tracks.length > 0 && (
                        <span className="truncate px-1 py-0.5 text-[11px] text-muted">
                          {r.tracks
                            .slice(0, 2)
                            .map((tk) => trackTitle.get(tk) ?? tk)
                            .join(", ")}
                          {r.tracks.length > 2 ? ` +${r.tracks.length - 2}` : ""}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="min-w-0 space-y-4">
          <Bookmarks />
          <Card>
            <CardTitle className="text-sm">{t("projects.library.coverageTitle")}</CardTitle>
            <p className="mt-1 text-sm text-muted">
              {t("projects.library.coverageText")}
            </p>
            <Button asChild variant="link" className="mt-1 h-auto px-0">
              <Link to="/coverage">{t("projects.library.coverageLink")}</Link>
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}
