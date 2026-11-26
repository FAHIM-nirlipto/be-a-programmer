import { useQuery } from "@tanstack/react-query";
import { http } from "@/lib/api";
import type { Me, TrackSummary } from "@/lib/types";
import { useAuth } from "@/stores/auth";

/** The signed-in learner and their profile (onboarding answers, preferences). */
export function useMe() {
  const token = useAuth((s) => s.token);
  return useQuery({ queryKey: ["me"], queryFn: () => http.get<Me>("/me"), enabled: !!token, staleTime: 60_000 });
}

export function useTracks() {
  return useQuery({ queryKey: ["tracks"], queryFn: () => http.get<TrackSummary[]>("/tracks"), staleTime: 60_000 });
}
