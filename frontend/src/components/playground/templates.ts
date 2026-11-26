import type { Language } from "@/lib/types";

export const PLAY_LANGUAGES: { id: Language; label: string }[] = [
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "javascript", label: "JavaScript" },
  { id: "sql", label: "SQL" },
];

/** Shown honestly as not runnable yet. */
export const COMING_SOON = ["C", "C++", "Go", "PHP"];

export const DATASETS = [
  { id: "school", label: "School", description: "departments, teachers, students, courses, enrollments" },
  { id: "shop", label: "Shop", description: "categories, products, customers, orders, order_items, payments" },
  { id: "hr", label: "HR", description: "departments, jobs, employees, projects, assignments" },
];

export const TEMPLATES: Record<Language, string> = {
  python: `# Python playground - press Ctrl+Enter to run
name = input("What is your name? ")
print(f"Hello, {name}!")

numbers = [3, 1, 4, 1, 5, 9]
print("Sorted:", sorted(numbers))
print("Total:", sum(numbers))
`,
  java: `// Java playground - the class must be called Main
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String name = in.hasNextLine() ? in.nextLine() : "world";
        System.out.println("Hello, " + name + "!");

        int[] numbers = {3, 1, 4, 1, 5, 9};
        int total = 0;
        for (int n : numbers) total += n;
        System.out.println("Total: " + total);
    }
}
`,
  javascript: `// JavaScript (Node.js) playground
const lines = require("fs").readFileSync(0, "utf8").split("\\n");
const name = lines[0] || "world";
console.log(\`Hello, \${name}!\`);

const numbers = [3, 1, 4, 1, 5, 9];
console.log("Sorted:", [...numbers].sort((a, b) => a - b).join(", "));
console.log("Total:", numbers.reduce((a, b) => a + b, 0));
`,
  sql: `-- SQL playground (SQLite). Pick a dataset on the right.
SELECT name
FROM sqlite_master
WHERE type = 'table'
ORDER BY name;
`,
};

export const INSTALL_HINT: Record<Language, string> = {
  python: "Install Python 3.10+ and make sure the `python` command works in a terminal, then ask an admin to re-detect runtimes.",
  java: "Install a JDK 17+ (java and javac on PATH, or configure the JDK path for the backend), then re-detect runtimes.",
  javascript: "Install Node.js 18+ so the `node` command works, then re-detect runtimes.",
  sql: "SQL runs on SQLite through Python - install Python 3.10+ and re-detect runtimes.",
};

/** Monaco ships a document formatter only for some languages. */
export const FORMATTABLE = new Set<Language>(["javascript"]);
