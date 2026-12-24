// Functional dependencies, for the labs on normal forms. Columns are single capital letters, and a set of
// columns is a string with its letters in order: "ABD". The pages show the same text through <Fds>, and
// scripts/depend.py works the answers out on its own.

export type Fd = { from: string; to: string };

export const cols = (s: string) => [...new Set(s)].filter((c) => /[A-Z]/.test(c)).sort().join("");
export const has = (set: string, part: string) => [...part].every((c) => set.includes(c));
export const join = (a: string, b: string) => cols(a + b);
export const minus = (a: string, b: string) => [...a].filter((c) => !b.includes(c)).join("");

/** "AB -> C, C -> D" */
export const parseFds = (s: string): Fd[] => s.split(",").filter((x) => x.trim()).map((x) => { const [a, b] = x.split("->"); return { from: cols(a), to: cols(b) }; });

/** The closure, one rule at a time: which dependency fired, and what it added. */
export function growth(start: string, fds: Fd[]): { set: string; steps: { fd: number; adds: string; set: string }[] } {
  let set = cols(start);
  const steps: { fd: number; adds: string; set: string }[] = [];
  for (let again = true; again; ) {
    again = false;
    fds.forEach((f, i) => {
      const adds = minus(f.to, set);
      if (adds && has(set, f.from)) { set = join(set, adds); steps.push({ fd: i, adds, set }); again = true; }
    });
  }
  return { set, steps };
}
export const closure = (start: string, fds: Fd[]) => growth(start, fds).set;

/** every subset of the columns, smallest first */
export function subsets(all: string): string[] {
  const c = [...all];
  return Array.from({ length: 1 << c.length }, (_, m) => c.filter((_, i) => m & (1 << i)).join("")).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
}

export function candidateKeys(all: string, fds: Fd[]): string[] {
  const keys: string[] = [];
  for (const s of subsets(all)) if (!keys.some((k) => has(s, k)) && closure(s, fds) === cols(all)) keys.push(s);
  return keys;
}
