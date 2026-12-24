import "@fontsource-variable/inter";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/noto-sans-bengali";
import "@fontsource-variable/anek-bangla";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster, toast } from "sonner";
import App from "./App";
import { ApiError, errorMessage } from "@/lib/api";
import { applyTheme, usePrefs } from "@/stores/prefs";

applyTheme(usePrefs.getState().theme);
window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => applyTheme(usePrefs.getState().theme));
document.documentElement.lang = usePrefs.getState().lang;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
      refetchOnWindowFocus: false,
    },
  },
  // Mutations surface their errors as toasts unless the page handles them itself (meta.silent).
  mutationCache: new MutationCache({
    onError: (err, _v, _c, mutation) => {
      if (!mutation.meta?.silent) toast.error(errorMessage(err));
    },
  }),
  queryCache: new QueryCache(),
});

// Content comes from the server in the learner's language, so everything is fetched again after a switch.
usePrefs.subscribe((state, previous) => {
  if (state.lang !== previous.lang) void queryClient.invalidateQueries();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster richColors closeButton position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
