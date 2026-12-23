import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Database, Table2, XCircle } from "lucide-react";
import { http } from "@/lib/api";
import type { RunResponse, SqlReport } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/misc";
import { useT } from "@/lib/i18n";

/** Reads the dataset's tables with a real query (the runner's SQLite copy), so the hint always matches the data. */
const SCHEMA_QUERY =
  "SELECT m.name AS table_name, p.name AS column_name, p.type AS column_type FROM sqlite_master m, pragma_table_info(m.name) p WHERE m.type = 'table' ORDER BY m.name, p.cid";

/** Parses the runner's ASCII table output (`| a | b |` rows) into cells. */
export function parseAsciiTable(stdout: string): { columns: string[]; rows: string[][] } | null {
  const lines = stdout.split(/\r?\n/).filter((l) => l.startsWith("|"));
  if (lines.length === 0) return null;
  const split = (l: string) =>
    l
      .slice(1, l.trimEnd().endsWith("|") ? l.trimEnd().length - 1 : undefined)
      .split("|")
      .map((c) => c.trim());
  const [head, ...rest] = lines;
  return { columns: split(head!), rows: rest.map(split) };
}

export function useSqlSchema(dataset?: string | null) {
  return useQuery({
    queryKey: ["sql-schema", dataset],
    enabled: !!dataset,
    staleTime: Infinity,
    queryFn: async () => {
      const r = await http.post<RunResponse>("/run", { language: "sql", code: SCHEMA_QUERY, dataset, purpose: "EXAMPLE" });
      if (r.status !== "OK") return { tables: [] as { name: string; columns: string[] }[], raw: r.stderr || r.stdout, status: r.status };
      const parsed = parseAsciiTable(r.stdout);
      const tables: { name: string; columns: string[] }[] = [];
      for (const row of parsed?.rows ?? []) {
        const [t, c, type] = row;
        if (!t || !c) continue;
        let entry = tables.find((x) => x.name === t);
        if (!entry) tables.push((entry = { name: t, columns: [] }));
        entry.columns.push(type ? `${c} ${type.toLowerCase()}` : c);
      }
      return { tables, raw: tables.length ? "" : r.stdout, status: r.status };
    },
  });
}

/** Schema hint for a SQL dataset (school / shop / hr). */
export function SqlSchema({ dataset, className }: { dataset: string; className?: string }) {
  const t = useT();
  const schema = useSqlSchema(dataset);
  return (
    <div className={cn("rounded-xl border border-border bg-surface p-3.5", className)}>
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <Database className="size-4 text-cyan" /> {t("practice.sql.dataset")} <code className="rounded bg-surface-2 px-1.5 font-mono text-xs">{dataset}</code>
      </p>
      {schema.isLoading ? (
        <Spinner className="py-2" />
      ) : schema.data && schema.data.tables.length > 0 ? (
        <ul className="space-y-1.5" aria-label={t("practice.sql.tablesIn", { dataset })}>
          {schema.data.tables.map((t) => (
            <li key={t.name} className="text-[13px] leading-5">
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-accent-strong">
                <Table2 className="size-3.5" />
                {t.name}
              </span>
              <span className="ml-1 font-mono text-muted">({t.columns.join(", ")})</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-muted">
          {schema.data?.status === "UNAVAILABLE"
            ? t("practice.sql.runtimeUnavailable")
            : t("practice.sql.schemaFailed")}
        </p>
      )}
    </div>
  );
}

/** Result of a graded SQL submission: the learner's real rows and how they compare to what was expected. */
export function SqlReportView({ report }: { report: SqlReport }) {
  const t = useT();
  const a = report.actual;
  return (
    <section aria-label={t("practice.sql.resultAria")} className="space-y-3" data-testid="sql-report">
      <div className={cn("flex flex-wrap items-center gap-3 rounded-xl border p-3.5", report.passed ? "border-success/40 bg-success-soft" : "border-danger/40 bg-danger-soft")}>
        {report.passed ? <CheckCircle2 className="size-5 text-success" /> : <XCircle className="size-5 text-danger" />}
        <p className={cn("min-w-0 flex-1 font-semibold", report.passed ? "text-success" : "text-danger")}>{report.message}</p>
        <span className="font-display text-xl font-bold">{Math.round(report.score)}%</span>
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <span>
          {t("practice.sql.expected")} <b>{report.expectedRows}</b> {t("practice.sql.rows")} × <b>{report.expectedColumns}</b> {t("practice.sql.columns")}
        </span>
        {a && !a.error && (
          <span className="text-muted">
            {t("practice.sql.yours")} <b className="text-fg">{a.rows.length}</b> {t("practice.sql.rows")} × <b className="text-fg">{a.columns.length}</b> {t("practice.sql.columns")}
          </span>
        )}
      </div>
      {a?.error && a.error !== report.message && <pre className="whitespace-pre-wrap rounded-lg bg-danger-soft p-3 font-mono text-[12.5px] text-danger">{a.error}</pre>}
      {a && !a.error && a.columns.length > 0 && (
        <div className="max-h-80 overflow-auto rounded-xl border border-border">
          <table className="w-full text-left font-mono text-[12.5px]">
            <thead className="sticky top-0 bg-surface-2">
              <tr>
                {a.columns.map((c, i) => (
                  <th key={i} className="border-b border-border px-3 py-2 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {a.rows.slice(0, 200).map((r, i) => (
                <tr key={i} className="odd:bg-surface even:bg-bg">
                  {r.map((cell, j) => (
                    <td key={j} className="border-b border-border/60 px-3 py-1.5">
                      {cell ?? <span className="text-muted">NULL</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
