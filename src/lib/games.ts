// Game trees for the pages on minimax and alpha-beta pruning, read from the short string that GameDraw draws:
//
//   "A(B(3 12 8) C(2 E(4 6)))"     a name with its children in brackets, a leaf is a number (or a letter for an unknown one)
//   "A(*B(0.5:8 0.5:2) 3)"         a star marks a chance node, and each of its children has a probability in front
//   "A(B(1/2/6 4/3/3) C(...))"     one number for each player
//
// Who moves is given by depth: ["max", "min"], repeated. Children are numbered from the left, so a place in the tree is a path
// such as "0.2". scripts/gametree.py does the same for the checkers, written separately.

export type Who = "max" | "min";
export type Game = { text: string; path: string; depth: number; chance: boolean; p?: number; kids: Game[]; value?: number[] };

export function parseGame(s: string): Game {
  let i = 0;
  const skip = () => { while (s[i] === " ") i++; };
  const node = (path: string, depth: number): Game => {
    skip();
    let t = "";
    while (i < s.length && !" ()".includes(s[i])) t += s[i++];
    const cut = /^([\d.]+):(.*)$/.exec(t), chance = (cut ? cut[2] : t).startsWith("*"), text = (cut ? cut[2] : t).replace("*", "");
    const g: Game = { text, path, depth, chance, p: cut ? Number(cut[1]) : undefined, kids: [] };
    if (s[i] === "(") {
      i++; skip();
      while (s[i] !== ")") { g.kids.push(node(path ? `${path}.${g.kids.length}` : String(g.kids.length), depth + 1)); skip(); }
      i++;
    } else if (/^-?[\d.]+(\/-?[\d.]+)*$/.test(text)) g.value = text.split("/").map(Number);
    return g;
  };
  return node("", 0);
}

export const everyNode = (g: Game): Game[] => [g, ...g.kids.flatMap(everyNode)];
export const mover = (g: Game, who: Who[]) => who[g.depth % who.length];

/** the value of every node by its path. `at` can replace leaf values */
export function values(g: Game, who: Who[], at: Record<string, number> = {}): Record<string, number> {
  const out: Record<string, number> = {};
  const go = (n: Game): number => {
    const v = n.kids.length === 0 ? at[n.path] ?? n.value?.[0] ?? NaN
      : n.chance ? n.kids.reduce((s, k) => s + (k.p ?? 1 / n.kids.length) * go(k), 0)
      : (mover(n, who) === "max" ? Math.max : Math.min)(...n.kids.map(go));
    out[n.path] = v;
    return v;
  };
  go(g);
  return out;
}

export type Turn = { path: string; what: "enter" | "leaf" | "back" | "cut"; alpha: number; beta: number; value?: number; cut?: string[] };

/** Alpha-beta, left to right, one line for each thing that happens. `alpha` and `beta` are those of the node itself at that moment.
 *  A node stops as soon as alpha is at least beta. `cut` lists the children that are never looked at. */
export function alphaBeta(g: Game, who: Who[], at: Record<string, number> = {}): Turn[] {
  const out: Turn[] = [];
  const go = (n: Game, alpha: number, beta: number): number => {
    if (!n.kids.length) { const v = at[n.path] ?? n.value![0]; out.push({ path: n.path, what: "leaf", alpha, beta, value: v }); return v; }
    out.push({ path: n.path, what: "enter", alpha, beta });
    const up = mover(n, who) === "max";
    let v = up ? -Infinity : Infinity;
    for (let i = 0; i < n.kids.length; i++) {
      const w = go(n.kids[i], alpha, beta);
      v = up ? Math.max(v, w) : Math.min(v, w);
      if (up) alpha = Math.max(alpha, v); else beta = Math.min(beta, v);
      const rest = n.kids.slice(i + 1).map((k) => k.path);
      if (alpha >= beta && rest.length) { out.push({ path: n.path, what: "cut", alpha, beta, value: v, cut: rest }); return v; }
      out.push({ path: n.path, what: "back", alpha, beta, value: v });
    }
    return v;
  };
  go(g, -Infinity, Infinity);
  return out;
}
