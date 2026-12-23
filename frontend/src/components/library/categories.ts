/** Resource categories (curriculum/resources/<category>). Unknown categories fall back to a prettified id. */
export const CATEGORIES: { id: string; label: string }[] = [
  { id: "cheatsheet", label: "Cheat sheets" },
  { id: "command-reference", label: "Command references" },
  { id: "debugging-guide", label: "Debugging guides" },
  { id: "glossary", label: "Glossary" },
  { id: "project-guide", label: "Project guides" },
  { id: "interview-notes", label: "Interview notes" },
  { id: "api-example", label: "API examples" },
  { id: "sql-example", label: "SQL examples" },
  { id: "architecture", label: "Architecture" },
  { id: "setup-guide", label: "Setup guides" },
];

export const LANGUAGES = ["python", "java", "javascript", "typescript", "sql", "solidity", "bash", "powershell"];

export function categoryLabel(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
