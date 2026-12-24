// Bottom-up clustering for the lab of k-means/hierarchical-clustering, written from the definitions: in every round, work out
// how far apart each two groups are, and join the two nearest. The first pair wins a tie. A tree is a string that Dendro draws,
// such as "[[A B 1] C 2.5]": two parts and the height at which they were joined.

export type Linkage = "single" | "complete" | "average" | "centroid" | "Ward";
export type P2 = [number, number];
export type Merge = { a: number[]; b: number[]; h: number };

const d = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const mean = (pts: P2[], g: number[]): P2 => [g.reduce((s, i) => s + pts[i][0], 0) / g.length, g.reduce((s, i) => s + pts[i][1], 0) / g.length];

/** how far apart two groups are. For Ward: how much the sum of squared distances grows if they're joined */
export function apart(pts: P2[], a: number[], b: number[], how: Linkage) {
  if (how === "centroid" || how === "Ward") { const m = d(mean(pts, a), mean(pts, b)); return how === "centroid" ? m : ((a.length * b.length) / (a.length + b.length)) * m * m; }
  const all = a.flatMap((i) => b.map((j) => d(pts[i], pts[j])));
  return how === "single" ? Math.min(...all) : how === "complete" ? Math.max(...all) : all.reduce((s, v) => s + v, 0) / all.length;
}

export function joinAll(pts: P2[], how: Linkage): Merge[] {
  let groups = pts.map((_, i) => [i]);
  const out: Merge[] = [];
  while (groups.length > 1) {
    let best = { i: 0, j: 1, h: Infinity };
    for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) { const h = apart(pts, groups[i], groups[j], how); if (h < best.h - 1e-9) best = { i, j, h }; }
    const a = groups[best.i], b = groups[best.j];
    out.push({ a, b, h: best.h });
    groups = [...groups.filter((_, k) => k !== best.i && k !== best.j), [...a, ...b]];
  }
  return out;
}

/** the groups when `k` of them are left */
export function groupsAt(n: number, merges: Merge[], k: number): number[][] {
  let groups = Array.from({ length: n }, (_, i) => [i]);
  for (const m of merges.slice(0, n - k)) groups = [...groups.filter((g) => !m.a.includes(g[0]) && !m.b.includes(g[0])), [...m.a, ...m.b]];
  return groups.sort((a, b) => Math.min(...a) - Math.min(...b));
}

export function treeText(names: string[], merges: Merge[]) {
  const text = new Map<string, string>(names.map((v, i) => [String(i), v]));
  let last = names[0] ?? "";
  for (const m of merges) { last = `[${text.get(m.a.join())} ${text.get(m.b.join())} ${Math.round(m.h * 100) / 100}]`; text.set([...m.a, ...m.b].join(), last); }
  return last;
}
