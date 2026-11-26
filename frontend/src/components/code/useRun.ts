import { useMutation, useQuery } from "@tanstack/react-query";
import { http } from "@/lib/api";
import type { Language, RunResponse, RuntimesResponse, SourceFile } from "@/lib/types";

export function useRuntimes() {
  return useQuery({
    queryKey: ["runtimes"],
    queryFn: () => http.get<RuntimesResponse>("/run/runtimes"),
    staleTime: 5 * 60_000,
  });
}

export interface RunVars {
  language: Language;
  code?: string;
  files?: SourceFile[];
  stdin?: string;
  dataset?: string | null;
  purpose?: "PLAYGROUND" | "EXAMPLE";
}

/** Executes code on the backend runner (a real, sandboxed process - never simulated). */
export function useRunCode() {
  return useMutation({
    mutationFn: (v: RunVars) => http.post<RunResponse>("/run", v),
  });
}
