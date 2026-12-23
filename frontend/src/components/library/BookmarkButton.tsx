import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { http } from "@/lib/api";
import { useT } from "@/lib/i18n";
import type { BookmarkView } from "@/lib/types";

export function useBookmarks() {
  return useQuery({ queryKey: ["bookmarks"], queryFn: () => http.get<BookmarkView[]>("/bookmarks") });
}

/** Toggles a bookmark for a lesson, resource, challenge or project. */
export function BookmarkButton({ itemType, itemId, size = "sm" }: { itemType: BookmarkView["itemType"]; itemId: string; size?: "sm" | "default" }) {
  const t = useT();
  const qc = useQueryClient();
  const list = useBookmarks();
  const saved = !!list.data?.some((b) => b.itemType === itemType && b.itemId === itemId);
  const toggle = useMutation({
    mutationFn: () =>
      saved ? http.del<void>(`/bookmarks/${itemType}/${encodeURIComponent(itemId)}`) : http.post<unknown>("/bookmarks", { itemType, itemId }),
    onSuccess: () => {
      toast.success(saved ? t("projects.bookmark.removed") : t("projects.bookmark.added"));
      void qc.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });
  return (
    <Button
      variant={saved ? "secondary" : "outline"}
      size={size}
      onClick={() => toggle.mutate()}
      loading={toggle.isPending}
      disabled={list.isLoading}
      aria-pressed={saved}
    >
      {!toggle.isPending && (saved ? <BookmarkCheck className="text-accent" /> : <Bookmark />)}
      {saved ? t("projects.bookmark.saved") : t("projects.bookmark.save")}
    </Button>
  );
}
