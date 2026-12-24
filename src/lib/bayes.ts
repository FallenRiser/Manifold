// Bayesian networks of yes/no variables for the pages on uncertainty, read from the short string that NetDraw draws:
//
//   "R: .3; W: .2; J|RW: .9 .6 .5 .05"     a capital letter, its parents after the bar, and the chance of "yes" for each row
//   "R; W; J|RW"                           only the arrows, without numbers
//
// The rows of a table go through the parents from the left, "yes" before "no", and the last parent changes fastest:
// J|RW lists RW = yes yes, yes no, no yes, no no. scripts/bayesnet.py reads the same strings for the checkers, written separately.

export type NetVar = { name: string; parents: string[]; p: number[] };
export type Net = NetVar[];
export type World = Record<string, boolean>;

export const parseNet = (s: string): Net =>
  s.split(";").map((x) => x.trim()).filter(Boolean).map((x) => {
    const [head, nums = ""] = x.split(":"), [name, pa = ""] = head.trim().split("|");
    return { name: name.trim(), parents: [...pa.trim()], p: nums.trim() ? nums.trim().split(/\s+/).map(Number) : [] };
  });

export const parentsOf = (net: Net, v: string) => net.find((x) => x.name === v)!.parents;
export const childrenOf = (net: Net, v: string) => net.filter((x) => x.parents.includes(v)).map((x) => x.name);
export const below = (net: Net, v: string): string[] => [...new Set(childrenOf(net, v).flatMap((c) => [c, ...below(net, c)]))];

/** every row of the parents, "yes" before "no", the last one fastest */
export const rowsFor = (names: string[]): boolean[][] =>
  names.length ? [true, false].flatMap((a) => rowsFor(names.slice(1)).map((r) => [a, ...r])) : [[]];

/** the chance that v is "yes" when its parents are as in w */
export const chance = (v: NetVar, w: World) => v.p[v.parents.reduce((i, q) => 2 * i + (w[q] ? 0 : 1), 0)];

export const jointOf = (net: Net, w: World) => net.reduce((s, v) => s * (w[v.name] ? chance(v, w) : 1 - chance(v, w)), 1);

/** the chance of everything in `seen`, by adding up all worlds that agree with it */
export function weightOf(net: Net, seen: World): number {
  const names = net.map((v) => v.name);
  return rowsFor(names).reduce((s, r) => {
    const w: World = Object.fromEntries(names.map((n, i) => [n, r[i]]));
    return Object.entries(seen).every(([k, b]) => w[k] === b) ? s + jointOf(net, w) : s;
  }, 0);
}
/** the chance that v is "yes" once `seen` is known */
export const given = (net: Net, v: string, seen: World) => (v in seen ? (seen[v] ? 1 : 0) : weightOf(net, { ...seen, [v]: true }) / weightOf(net, seen));

// ---- paths --------------------------------------------------------------------------------------

export type Middle = { v: string; kind: "chain" | "fork" | "collider"; open: boolean };
export type Way = { nodes: string[]; arrows: ("→" | "←")[]; middle: Middle[]; open: boolean };

/** Every way from a to b along the arrows, in either direction, without visiting anything twice. */
export function ways(net: Net, a: string, b: string, seen: string[]): Way[] {
  const out: Way[] = [];
  const next = (v: string) => [...parentsOf(net, v), ...childrenOf(net, v)];
  const go = (path: string[]) => {
    const last = path[path.length - 1];
    if (last === b) {
      const arrows = path.slice(1).map((v, i) => (parentsOf(net, v).includes(path[i]) ? "→" as const : "←" as const));
      const middle = path.slice(1, -1).map((v, i): Middle => {
        const kind = arrows[i] === "→" && arrows[i + 1] === "←" ? "collider" : arrows[i] === "←" && arrows[i + 1] === "→" ? "fork" : "chain";
        return { v, kind, open: kind === "collider" ? [v, ...below(net, v)].some((x) => seen.includes(x)) : !seen.includes(v) };
      });
      out.push({ nodes: path, arrows, middle, open: middle.every((m) => m.open) });
      return;
    }
    for (const v of next(last)) if (!path.includes(v)) go([...path, v]);
  };
  go([a]);
  return out;
}

// ---- summing out --------------------------------------------------------------------------------

export type Summed = { v: string; joined: string[]; left: string[]; rows: number };

/** Sum the variables out one after another. A table is known by the letters it's about; `joined` is the table that has to be built. */
export function sumOut(tables: string[][], order: string[]): { steps: Summed[]; left: string[][] } {
  let now = tables;
  const steps = order.map((v) => {
    const mine = now.filter((t) => t.includes(v)), joined = [...new Set([v, ...mine.flat()])].sort(), left = joined.filter((x) => x !== v);
    now = [...now.filter((t) => !t.includes(v)), ...(left.length ? [left] : [])];
    return { v, joined, left, rows: 2 ** joined.length };
  });
  return { steps, left: now };
}
/** the tables of a network once the seen variables are fixed */
export const tablesOf = (net: Net, seen: string[] = []) => net.map((v) => [v.name, ...v.parents].filter((x) => !seen.includes(x))).filter((t) => t.length);

export const orders = (vs: string[]): string[][] => (vs.length ? vs.flatMap((v) => orders(vs.filter((x) => x !== v)).map((o) => [v, ...o])) : [[]]);

// ---- drawing at random --------------------------------------------------------------------------

/** a small generator with a fixed start, so that a lab shows the same mornings to everybody */
export function dice(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One world, parents first. What's in `seen` is fixed, and the weight is the chance of just that, given the parents. */
export function drawWorld(net: Net, seen: World, u: () => number): { w: World; weight: number } {
  const w: World = {};
  let weight = 1;
  for (const v of net) {
    const p = chance(v, w);
    if (v.name in seen) { w[v.name] = seen[v.name]; weight *= seen[v.name] ? p : 1 - p; } else w[v.name] = u() < p;
  }
  return { w, weight };
}

/** the chance of v = "yes" if everything else is as in w: only v's own table and those of its children matter */
export function aloneGiven(net: Net, v: string, w: World): number {
  const mine = net.filter((x) => x.name === v || x.parents.includes(v));
  const s = [true, false].map((b) => { const z = { ...w, [v]: b }; return mine.reduce((t, x) => t * (z[x.name] ? chance(x, z) : 1 - chance(x, z)), 1); });
  return s[0] / (s[0] + s[1]);
}
