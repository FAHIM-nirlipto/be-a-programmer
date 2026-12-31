import { sha256 } from "@/lib/sha256";

/**
 * A small Git, for practising: commits, branches, switching and merging with real three-way rules, but one conflict
 * region per file and no remotes. Messages follow the wording of the real tool so that learners recognise them later.
 */
export type Tree = Readonly<Record<string, string>>;

export interface Commit {
  id: string;
  message: string;
  parents: readonly string[];
  tree: Tree;
  /** Branch it was made on; only used to choose a column in the drawing. */
  branch: string;
}

export type Mission = "commit" | "branch" | "merge" | "conflict" | "resolve";
export const MISSIONS: readonly Mission[] = ["commit", "branch", "merge", "conflict", "resolve"];

export interface Repo {
  ready: boolean;
  /** Files on disk. */
  work: Tree;
  /** What the next commit will contain. */
  index: Tree;
  commits: readonly Commit[];
  /** Branch name → commit id; "" before the first commit. */
  branches: Readonly<Record<string, string>>;
  head: string;
  merging: { id: string; branch: string; conflicts: readonly string[] } | null;
  done: readonly Mission[];
}

export const EMPTY_REPO: Repo = { ready: false, work: {}, index: {}, commits: [], branches: {}, head: "main", merging: null, done: [] };

export interface Result {
  repo: Repo;
  output: string;
  ok: boolean;
}

const names = (...trees: Tree[]) => [...new Set(trees.flatMap((t) => Object.keys(t)))].sort();
const without = (t: Tree, name: string): Tree => Object.fromEntries(Object.entries(t).filter(([k]) => k !== name));
const put = (t: Tree, name: string, content: string | undefined): Tree => (content === undefined ? without(t, name) : { ...t, [name]: content });
const complete = (r: Repo, m: Mission): Repo => (r.done.includes(m) ? r : { ...r, done: [...r.done, m] });

export const commitOf = (r: Repo, id: string) => r.commits.find((c) => c.id === id);
const headTree = (r: Repo): Tree => commitOf(r, r.branches[r.head] ?? "")?.tree ?? {};

export function ancestors(r: Repo, id: string): string[] {
  const seen: string[] = [];
  const queue = [id];
  while (queue.length) {
    const next = queue.shift()!;
    if (!next || seen.includes(next)) continue;
    seen.push(next);
    queue.push(...(commitOf(r, next)?.parents ?? []));
  }
  return seen;
}

/** Splits like a shell would: words, with "quoted parts" kept together. */
export function words(line: string): string[] {
  return [...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]!);
}

function status(r: Repo): string {
  const head = headTree(r);
  const conflicts = r.merging?.conflicts ?? [];
  const change = (from: Tree, to: Tree, f: string) => (from[f] === undefined ? "new file:   " : to[f] === undefined ? "deleted:    " : "modified:   ") + f;
  const staged = names(head, r.index).filter((f) => head[f] !== r.index[f] && !conflicts.includes(f));
  const unstaged = Object.keys(r.index).filter((f) => r.index[f] !== r.work[f] && !conflicts.includes(f)).sort();
  const untracked = names(r.work).filter((f) => r.index[f] === undefined && !conflicts.includes(f));
  const out = [`On branch ${r.head}`];
  if (!r.branches[r.head]) out.push("", "No commits yet");
  if (r.merging) out.push(conflicts.length ? "You have unmerged paths.\n  (fix conflicts and run \"git commit\")" : "All conflicts fixed but you are still merging.\n  (use \"git commit\" to conclude merge)");
  if (staged.length) out.push("", "Changes to be committed:", ...staged.map((f) => `\t${change(head, r.index, f)}`));
  if (conflicts.length) out.push("", "Unmerged paths:", "  (use \"git add <file>...\" to mark resolution)", ...conflicts.map((f) => `\tboth modified:   ${f}`));
  if (unstaged.length) out.push("", "Changes not staged for commit:", ...unstaged.map((f) => `\t${change(r.index, r.work, f)}`));
  if (untracked.length) out.push("", "Untracked files:", "  (use \"git add <file>...\" to include in what will be committed)", ...untracked.map((f) => `\t${f}`));
  if (!staged.length && !conflicts.length) {
    if (unstaged.length) out.push("", "no changes added to commit (use \"git add\")");
    else if (untracked.length) out.push("", "nothing added to commit but untracked files present (use \"git add\" to track)");
    else if (!r.merging) out.push(r.branches[r.head] ? "nothing to commit, working tree clean" : "\nnothing to commit (create/copy files and use \"git add\" to track)");
  }
  return out.join("\n");
}

function commit(r: Repo, message: string): Result {
  if (r.merging?.conflicts.length) return fail(r, "error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add <file>'");
  const head = r.branches[r.head] ?? "";
  const before = headTree(r);
  if (!r.merging && names(before, r.index).every((f) => before[f] === r.index[f])) return fail(r, status(r));
  const parents = [head, r.merging?.id ?? ""].filter(Boolean);
  const id = sha256(JSON.stringify([parents, message, r.index, r.commits.length])).slice(0, 7);
  const c: Commit = { id, message, parents, tree: r.index, branch: r.head };
  const changed = names(before, r.index).filter((f) => before[f] !== r.index[f]).length;
  let next: Repo = { ...r, commits: [...r.commits, c], branches: { ...r.branches, [r.head]: id }, merging: null };
  next = complete(next, "commit");
  if (r.merging) next = complete(complete(next, "merge"), "resolve");
  else if (r.head !== "main") next = complete(next, "branch");
  return ok(next, `[${r.head}${head ? "" : " (root-commit)"} ${id}] ${message}\n ${changed} file${changed === 1 ? "" : "s"} changed`);
}

/** Moves disk and index to another commit, but refuses to destroy work that was not committed. */
function moveTo(r: Repo, target: Tree, action: string): Repo | string {
  const from = headTree(r);
  const touched = names(from, target).filter((f) => from[f] !== target[f]);
  const lost = touched.filter((f) => r.index[f] !== from[f] || (r.work[f] !== from[f] && r.work[f] !== target[f]));
  if (lost.length) return `error: Your local changes to the following files would be overwritten by ${action}:\n${lost.map((f) => `\t${f}`).join("\n")}\nPlease commit your changes before you ${action === "merge" ? "merge" : "switch branches"}.\nAborting`;
  let { work, index } = r;
  for (const f of touched) {
    work = put(work, f, target[f]);
    index = put(index, f, target[f]);
  }
  return { ...r, work, index };
}

function switchTo(r: Repo, name: string | undefined, create: boolean): Result {
  if (!name) return fail(r, "fatal: missing branch name");
  if (r.merging) return fail(r, "fatal: cannot switch branch while merging\nhint: Consider \"git merge --abort\".");
  const tip = r.branches[r.head] ?? "";
  if (create) {
    if (name in r.branches) return fail(r, `fatal: a branch named '${name}' already exists`);
    if (!validBranch(name)) return fail(r, `fatal: '${name}' is not a valid branch name`);
    return ok({ ...r, head: name, branches: tip ? { ...r.branches, [name]: tip } : r.branches }, `Switched to a new branch '${name}'`);
  }
  if (name === r.head) return ok(r, `Already on '${name}'`);
  if (!(name in r.branches)) return fail(r, `fatal: invalid reference: ${name}`);
  const moved = moveTo(r, commitOf(r, r.branches[name]!)!.tree, "checkout");
  return typeof moved === "string" ? fail(r, moved) : ok({ ...moved, head: name }, `Switched to branch '${name}'`);
}

const validBranch = (n: string) => /^[A-Za-z0-9][\w./-]*$/.test(n) && !n.includes("..") && !n.endsWith("/") && !n.endsWith(".");

function merge(r: Repo, name: string | undefined): Result {
  if (name === "--abort") {
    if (!r.merging) return fail(r, "fatal: There is no merge to abort (MERGE_HEAD missing).");
    const tree = headTree(r);
    const untracked = Object.fromEntries(Object.entries(r.work).filter(([f]) => r.index[f] === undefined && !r.merging!.conflicts.includes(f)));
    return ok({ ...r, work: { ...untracked, ...tree }, index: tree, merging: null }, "");
  }
  if (r.merging) return fail(r, "error: Merging is not possible because you have unmerged files.");
  const theirs = name ? r.branches[name] : undefined;
  if (!name || !theirs) return fail(r, `merge: ${name ?? ""} - not something we can merge`);
  const ours = r.branches[r.head]!;
  if (!ours) return fail(r, "fatal: this branch has no commits yet");
  const mine = ancestors(r, ours);
  if (mine.includes(theirs)) return ok(r, "Already up to date.");
  const target = commitOf(r, theirs)!;
  if (ancestors(r, theirs).includes(ours)) {
    const moved = moveTo(r, target.tree, "merge");
    if (typeof moved === "string") return fail(r, moved);
    return ok(complete({ ...moved, branches: { ...r.branches, [r.head]: theirs } }, "merge"), `Updating ${ours}..${theirs}\nFast-forward`);
  }

  const base = commitOf(r, ancestors(r, theirs).find((id) => mine.includes(id)) ?? "")?.tree ?? {};
  const a = headTree(r);
  let clean: Tree = a;
  const conflicts: string[] = [];
  for (const f of names(base, a, target.tree)) {
    const [o, x, y] = [base[f], a[f], target.tree[f]];
    if (x === y || y === o) continue;
    if (x === o) clean = put(clean, f, y);
    else conflicts.push(f);
  }
  const moved = moveTo(r, conflicts.reduce((t, f) => put(t, f, `<<<<<<< HEAD\n${a[f] ?? ""}\n=======\n${target.tree[f] ?? ""}\n>>>>>>> ${name}`), clean), "merge");
  if (typeof moved === "string") return fail(r, moved);
  const merging: Repo = { ...moved, merging: { id: theirs, branch: name, conflicts } };
  if (!conflicts.length) {
    const c = commit(merging, `Merge branch '${name}'${r.head === "main" ? "" : ` into ${r.head}`}`);
    // finishing a clean merge is not "resolving a conflict"
    return ok({ ...c.repo, done: r.done.includes("resolve") ? c.repo.done : c.repo.done.filter((m) => m !== "resolve") }, "Merge made by the 'ort' strategy.");
  }
  return fail(complete(merging, "conflict"), `${conflicts.map((f) => `Auto-merging ${f}\nCONFLICT (content): Merge conflict in ${f}`).join("\n")}\nAutomatic merge failed; fix conflicts and then commit the result.`);
}

function log(r: Repo): Result {
  const tip = r.branches[r.head] ?? "";
  if (!tip) return fail(r, `fatal: your current branch '${r.head}' does not have any commits yet`);
  const mine = ancestors(r, tip);
  const lines = [...r.commits].reverse().filter((c) => mine.includes(c.id)).map((c) => {
    const at = Object.keys(r.branches).filter((b) => r.branches[b] === c.id && b !== r.head);
    const refs = [...(c.id === tip ? [`HEAD -> ${r.head}`] : []), ...at];
    return `${c.id}${refs.length ? ` (${refs.join(", ")})` : ""} ${c.message}`;
  });
  return ok(r, lines.join("\n"));
}

function add(r: Repo, files: string[]): Result {
  if (!files.length) return fail(r, "Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?");
  const all = files.some((f) => f === "." || f === "-A");
  const list = all ? names(r.work, r.index) : files;
  const missing = list.find((f) => r.work[f] === undefined && r.index[f] === undefined);
  if (missing) return fail(r, `fatal: pathspec '${missing}' did not match any files`);
  const index = list.reduce((t, f) => put(t, f, r.work[f]), r.index);
  const merging = r.merging && { ...r.merging, conflicts: r.merging.conflicts.filter((f) => !list.includes(f)) };
  return ok({ ...r, index, merging }, "");
}

const ok = (repo: Repo, output: string): Result => ({ repo, output, ok: true });
const fail = (repo: Repo, output: string): Result => ({ repo, output, ok: false });

export const writeFile = (r: Repo, name: string, content: string): Repo => ({ ...r, work: put(r.work, name, content) });

export function run(r: Repo, line: string): Result {
  const input = line.trim();
  const redirect = /^echo\s+(.*?)\s*(>>?)\s*(\S+)$/.exec(input);
  if (redirect) {
    const text = words(redirect[1]!).join(" ");
    const file = redirect[3]!;
    const old = r.work[file];
    return ok(writeFile(r, file, redirect[2] === ">>" && old ? `${old}\n${text}` : text), "");
  }
  const [tool, cmd, ...args] = words(input);
  const file = cmd ?? "";
  switch (tool) {
    case "ls":
      return ok(r, names(r.work).join("  "));
    case "cat":
      return r.work[file] === undefined ? fail(r, `cat: ${file}: No such file or directory`) : ok(r, r.work[file]);
    case "rm":
      return r.work[file] === undefined ? fail(r, `rm: cannot remove '${file}': No such file or directory`) : ok({ ...r, work: without(r.work, file) }, "");
    case "git":
      break;
    default:
      return fail(r, `${tool ?? ""}: command not found`);
  }

  if (cmd === "init") return r.ready ? ok(r, "Reinitialized existing Git repository") : ok({ ...r, ready: true }, "Initialized empty Git repository");
  if (!r.ready) return fail(r, "fatal: not a git repository (or any of the parent directories): .git");
  switch (cmd) {
    case "status":
      return ok(r, status(r));
    case "add":
      return add(r, args);
    case "commit": {
      const m = args.indexOf("-m");
      const message = m >= 0 ? args[m + 1] : r.merging ? `Merge branch '${r.merging.branch}'` : undefined;
      return message ? commit(r, message) : fail(r, "Use: git commit -m \"your message\"");
    }
    case "log":
      return log(r);
    case "branch": {
      const name = args[0];
      if (!name) return ok(r, Object.keys(r.branches).sort().map((b) => `${b === r.head ? "*" : " "} ${b}`).join("\n"));
      if (name.startsWith("-")) return fail(r, `git branch ${name} is not part of this lab.`);
      if (name in r.branches) return fail(r, `fatal: a branch named '${name}' already exists`);
      if (!r.branches[r.head]) return fail(r, `fatal: not a valid object name: '${r.head}'`);
      return validBranch(name) ? ok({ ...r, branches: { ...r.branches, [name]: r.branches[r.head]! } }, "") : fail(r, `fatal: '${name}' is not a valid branch name`);
    }
    case "switch":
      return args[0] === "-c" ? switchTo(r, args[1], true) : switchTo(r, args[0], false);
    case "checkout":
      return args[0] === "-b" ? switchTo(r, args[1], true) : switchTo(r, args[0], false);
    case "merge":
      return merge(r, args[0]);
    default:
      return fail(r, `git: '${cmd ?? ""}' is not part of this lab.`);
  }
}
