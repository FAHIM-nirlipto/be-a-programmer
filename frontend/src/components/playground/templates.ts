import type { Language } from "@/lib/types";
import type { MessageKey } from "@/lib/i18n";

export const PLAY_LANGUAGES: { id: Language; label: string }[] = [
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "javascript", label: "JavaScript" },
  { id: "sql", label: "SQL" },
  { id: "c", label: "C" },
  { id: "cpp", label: "C++" },
  { id: "go", label: "Go" },
  { id: "php", label: "PHP" },
];

/** `label` is the English name; render `labelKey` with `t()` so it follows the UI language. */
export const DATASETS: { id: string; label: string; labelKey: MessageKey; description: string }[] = [
  { id: "school", label: "School", labelKey: "practice.dataset.school", description: "departments, teachers, students, courses, enrollments" },
  { id: "shop", label: "Shop", labelKey: "practice.dataset.shop", description: "categories, products, customers, orders, order_items, payments" },
  { id: "hr", label: "HR", labelKey: "practice.dataset.hr", description: "departments, jobs, employees, projects, assignments" },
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
  c: `// C playground (C17)
#include <stdio.h>

int main(void) {
    char name[64] = "world";
    if (scanf("%63s", name) != 1) { /* keep "world" */ }
    printf("Hello, %s!\\n", name);

    int numbers[] = {3, 1, 4, 1, 5, 9};
    int total = 0;
    for (int i = 0; i < 6; i++) total += numbers[i];
    printf("Total: %d\\n", total);
    return 0;
}
`,
  cpp: `// C++ playground (C++20)
#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

int main() {
    std::string name;
    if (!std::getline(std::cin, name) || name.empty()) name = "world";
    std::cout << "Hello, " << name << "!\\n";

    std::vector<int> numbers{3, 1, 4, 1, 5, 9};
    std::sort(numbers.begin(), numbers.end());
    std::cout << "Total: " << std::accumulate(numbers.begin(), numbers.end(), 0) << "\\n";
}
`,
  go: `// Go playground - package main with func main
package main

import (
	"bufio"
	"fmt"
	"os"
	"sort"
)

func main() {
	name := "world"
	in := bufio.NewScanner(os.Stdin)
	if in.Scan() && in.Text() != "" {
		name = in.Text()
	}
	fmt.Printf("Hello, %s!\\n", name)

	numbers := []int{3, 1, 4, 1, 5, 9}
	sort.Ints(numbers)
	total := 0
	for _, n := range numbers {
		total += n
	}
	fmt.Println("Sorted:", numbers, "Total:", total)
}
`,
  php: `<?php
// PHP playground
$name = trim((string) fgets(STDIN));
if ($name === '') $name = 'world';
echo "Hello, $name!\n";

$numbers = [3, 1, 4, 1, 5, 9];
sort($numbers);
echo 'Sorted: ' . implode(', ', $numbers) . "\n";
echo 'Total: ' . array_sum($numbers) . "\n";
`,};

export const INSTALL_HINT: Record<Language, string> = {
  python: "Install Python 3.10+ and make sure the `python` command works in a terminal, then ask an admin to re-detect runtimes.",
  java: "Install a JDK 17+ (java and javac on PATH, or configure the JDK path for the backend), then re-detect runtimes.",
  javascript: "Install Node.js 18+ so the `node` command works, then re-detect runtimes.",
  sql: "SQL runs on SQLite through Python - install Python 3.10+ and re-detect runtimes.",
  c: "C runs in Docker mode (EXECUTION_MODE=docker). Locally it needs gcc and RUNNER_ALLOW_NATIVE=true, because native programs are not sandboxed.",
  cpp: "C++ runs in Docker mode (EXECUTION_MODE=docker). Locally it needs g++ and RUNNER_ALLOW_NATIVE=true, because native programs are not sandboxed.",
  go: "Go runs in Docker mode (EXECUTION_MODE=docker). Locally it needs Go 1.21+ and RUNNER_ALLOW_NATIVE=true, because native programs are not sandboxed.",
  php: "Install PHP 8+ so the `php` command works (or use Docker mode), then re-detect runtimes.",
};

/** Translation keys of INSTALL_HINT; render with `t()`. */
export const INSTALL_HINT_KEY: Record<Language, MessageKey> = {
  python: "practice.install.python",
  java: "practice.install.java",
  javascript: "practice.install.javascript",
  sql: "practice.install.sql",
  c: "practice.install.c",
  cpp: "practice.install.cpp",
  go: "practice.install.go",
  php: "practice.install.php",
};

/** Monaco ships a document formatter only for some languages. */
export const FORMATTABLE = new Set<Language>(["javascript"]);
