import { useMemo, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Download, FileText, ListTree, Printer } from "lucide-react";
import { BookmarkButton } from "@/components/library/BookmarkButton";
import { categoryLabel } from "@/components/library/categories";
import { extractToc } from "@/components/library/toc";
import { ListenButton } from "@/components/reader/ListenButton";
import { ReadingOptions, useReadingStyle } from "@/components/reader/ReadingView";
import { Markdown } from "@/components/Markdown";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardTitle } from "@/components/ui/card";
import { ErrorState, Skeleton } from "@/components/ui/misc";
import { ApiError, download, errorMessage, http } from "@/lib/api";
import { useT } from "@/lib/i18n";
import type { Resource, ResourceSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Print only the article: hide the app chrome (sidebar, top bar, floating mentor) and page controls. */
const printCss = (mentorLabel: string) => `@media print {
  aside, header, .no-print, [data-testid="reader-bar"], [aria-label="${mentorLabel}"] { display: none !important; }
  .lg\\:pl-64 { padding-left: 0 !important; }
  main { max-width: none !important; padding: 0 !important; }
  .print-article { border: 0 !important; padding: 0 !important; }
  pre { white-space: pre-wrap !important; }
}`;

export default function ResourcePage() {
  const t = useT();
  const { resourceId = "" } = useParams();
  const readingStyle = useReadingStyle();
  const article = useRef<HTMLDivElement>(null);
  const res = useQuery({ queryKey: ["resource", resourceId], queryFn: () => http.get<Resource>(`/resources/${resourceId}`) });
  const category = res.data?.category;
  const related = useQuery({
    queryKey: ["resources", { category }],
    queryFn: () => http.get<ResourceSummary[]>("/resources", { category }),
    enabled: !!category,
  });
  const toc = useMemo(() => (res.data ? extractToc(res.data.body) : []), [res.data]);
  const relatedList = (related.data ?? []).filter((r) => r.id !== resourceId).slice(0, 5);

  const jumpTo = (text: string) => {
    const el = Array.from(article.current?.querySelectorAll("h2, h3") ?? []).find((h) => h.textContent?.trim() === text);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    (el as HTMLElement | undefined)?.focus?.();
  };

  if (res.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-[60vh]" />
      </div>
    );
  }
  if (res.isError || !res.data) {
    const notFound = res.error instanceof ApiError && res.error.status === 404;
    return (
      <div>
        <ErrorState message={notFound ? t("projects.resource.notFound") : errorMessage(res.error)} onRetry={notFound ? undefined : () => void res.refetch()} />
        <div className="text-center">
          <Button asChild variant="link">
            <Link to="/library">{t("projects.resource.backToLibrary")}</Link>
          </Button>
        </div>
      </div>
    );
  }
  const r = res.data;
  // The body usually starts with "# Title"; the page header already shows the title.
  const body = r.body.replace(/^\s*#\s+.+\r?\n/, "");

  return (
    <div>
      <style>{printCss(t("common.askMentor"))}</style>
      <Link to="/library" className="no-print mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> {t("projects.resource.library")}
      </Link>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <Badge tone="accent">{categoryLabel(r.category)}</Badge>
          <h1 data-read className="mt-2 text-2xl font-bold sm:text-3xl">{r.title}</h1>
          <p className="mt-1.5 max-w-3xl text-[15px] text-muted">{r.summary}</p>
        </div>
        <div className="no-print flex flex-wrap gap-2 lg:max-w-md lg:justify-end">
          <ListenButton source={`resource:${r.id}`} title={r.title} />
          <BookmarkButton itemType="RESOURCE" itemId={r.id} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => void download(`/resources/${r.id}/download`, `${r.id}.md`).catch((e) => toast.error(errorMessage(e)))}
          >
            <Download /> {t("projects.resource.download")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer /> {t("projects.resource.print")}
          </Button>
          <ReadingOptions />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <article ref={article} className="print-article min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-8">
          <div data-read className="reading" style={readingStyle}>
            <Markdown className="[&_h2]:scroll-mt-24 [&_h3]:scroll-mt-24">{body}</Markdown>
          </div>
          <p className="mt-8 border-t border-border pt-3 text-xs text-muted">
            {t("projects.resource.source")} <code>{r.sourcePath}</code>
          </p>
        </article>

        <aside className="no-print min-w-0 space-y-4 lg:sticky lg:top-20 lg:self-start">
          {toc.length > 0 && (
            <Card className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <ListTree className="size-4 text-accent" aria-hidden />
                <CardTitle className="text-sm">{t("projects.resource.onThisPage")}</CardTitle>
              </div>
              <nav aria-label={t("projects.resource.toc")} className="max-h-[50vh] overflow-y-auto">
                <ul className="space-y-0.5">
                  {toc.map((entry, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => jumpTo(entry.text)}
                        className={cn(
                          "w-full cursor-pointer truncate rounded-md px-2 py-1 text-left text-[13px] text-muted hover:bg-surface-2 hover:text-fg",
                          entry.level === 3 && "pl-5 text-xs",
                        )}
                      >
                        {entry.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </Card>
          )}
          <Card className="p-4">
            <CardTitle className="text-sm">{t("projects.resource.related", { category: categoryLabel(r.category).toLowerCase() })}</CardTitle>
            {related.isLoading && <Skeleton className="mt-2 h-16" />}
            {relatedList.length === 0 && !related.isLoading && <p className="mt-1 text-sm text-muted">{t("projects.resource.noRelated")}</p>}
            <ul className="mt-2 space-y-0.5">
              {relatedList.map((x) => (
                <li key={x.id}>
                  <Link to={`/library/${x.id}`} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-surface-2">
                    <FileText className="size-4 shrink-0 text-muted" aria-hidden />
                    <span className="truncate">{x.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}
