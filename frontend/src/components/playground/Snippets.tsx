import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileCode2, FolderOpen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, http } from "@/lib/api";
import type { Snippet } from "@/lib/types";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, Spinner } from "@/components/ui/misc";
import { LANGUAGE_LABEL } from "@/components/challenge/meta";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

export function useSnippets() {
  return useQuery({ queryKey: ["snippets"], queryFn: () => http.get<Snippet[]>("/run/snippets") });
}

/** The learner's saved snippets: click to load, trash to delete (with confirmation). */
export function SnippetList({ currentId, onLoad, onDeleted }: { currentId: number | null; onLoad: (s: Snippet) => void; onDeleted: (id: number) => void }) {
  const t = useT();
  const qc = useQueryClient();
  const list = useSnippets();
  const [toDelete, setToDelete] = useState<Snippet | null>(null);
  const del = useMutation({
    mutationFn: (id: number) => http.del<void>(`/run/snippets/${id}`),
    onSuccess: (_, id) => {
      toast.success(t("practice.snippets.deleted"));
      onDeleted(id);
      setToDelete(null);
      void qc.invalidateQueries({ queryKey: ["snippets"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  if (list.isLoading) return <Spinner />;
  if (!list.data?.length)
    return <EmptyState className="py-6" icon={<FolderOpen />} title={t("practice.snippets.emptyTitle")} description={t("practice.snippets.emptyDesc")} />;
  return (
    <>
      <ul className="max-h-72 space-y-1 overflow-y-auto" aria-label={t("practice.snippets.savedAria")}>
        {list.data.map((s) => (
          <li key={s.id} className={cn("group flex items-center gap-2 rounded-xl px-2 py-1.5", currentId === s.id ? "bg-accent-soft" : "hover:bg-surface-2")}>
            <button type="button" onClick={() => onLoad(s)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left">
              <FileCode2 className="size-4 shrink-0 text-muted" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{s.title}</span>
                <span className="text-xs text-muted">
                  {LANGUAGE_LABEL[s.language] ?? s.language} · {new Date(s.updatedAt).toLocaleDateString()}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setToDelete(s)}
              className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-danger-soft hover:text-danger"
              aria-label={t("practice.snippets.deleteAria", { title: s.title })}
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={t("practice.snippets.confirmTitle")}
        description={toDelete ? t("practice.snippets.confirmDesc", { title: toDelete.title }) : undefined}
        confirmLabel={t("practice.snippets.delete")}
        loading={del.isPending}
        onConfirm={() => toDelete && del.mutate(toDelete.id)}
      />
    </>
  );
}
