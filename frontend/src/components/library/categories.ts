import { tr, type MessageKey } from "@/lib/i18n";

/** Resource categories (curriculum/resources/<category>). Unknown categories fall back to a prettified id. */
export const CATEGORIES: { id: string; label: string; labelKey: MessageKey }[] = [
  { id: "cheatsheet", label: "Cheat sheets", labelKey: "projects.category.cheatsheet" },
  { id: "command-reference", label: "Command references", labelKey: "projects.category.commandReference" },
  { id: "debugging-guide", label: "Debugging guides", labelKey: "projects.category.debuggingGuide" },
  { id: "glossary", label: "Glossary", labelKey: "projects.category.glossary" },
  { id: "project-guide", label: "Project guides", labelKey: "projects.category.projectGuide" },
  { id: "interview-notes", label: "Interview notes", labelKey: "projects.category.interviewNotes" },
  { id: "api-example", label: "API examples", labelKey: "projects.category.apiExample" },
  { id: "sql-example", label: "SQL examples", labelKey: "projects.category.sqlExample" },
  { id: "architecture", label: "Architecture", labelKey: "projects.category.architecture" },
  { id: "setup-guide", label: "Setup guides", labelKey: "projects.category.setupGuide" },
];

export const LANGUAGES = ["python", "java", "javascript", "typescript", "sql", "solidity", "bash", "powershell"];

/** The category name in the learner's language. Call at render time (not at module load). */
export function categoryLabel(id: string) {
  const known = CATEGORIES.find((c) => c.id === id);
  return known ? tr(known.labelKey) : id.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
