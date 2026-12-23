import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage, http } from "@/lib/api";
import type { BookmarkView } from "@/lib/types";
import { tr } from "@/lib/i18n";

type ItemType = BookmarkView["itemType"];

/** Bookmark state + toggle for one item (lesson, challenge...). */
export function useBookmark(itemType: ItemType, itemId?: string) {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["bookmarks"], queryFn: () => http.get<BookmarkView[]>("/bookmarks"), staleTime: 60_000 });
  const bookmarked = !!list.data?.some((b) => b.itemType === itemType && b.itemId === itemId);
  const toggle = useMutation({
    mutationFn: () =>
      bookmarked ? http.del<void>(`/bookmarks/${itemType}/${itemId}`) : http.post<unknown>("/bookmarks", { itemType, itemId }),
    onSuccess: () => {
      toast.success(bookmarked ? tr("learn.bookmark.removed") : tr("learn.bookmark.added"));
      void qc.invalidateQueries({ queryKey: ["bookmarks"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return { bookmarked, toggle: () => itemId && toggle.mutate(), pending: toggle.isPending };
}
