import { parseEdges } from "@/components/drawings";

// Search on a drawn graph, one step at a time, for the labs of the search pages. The graph is the same short string that
// GraphDraw draws. Every method is the same loop: take one from the waiting list, look at its neighbours, add the new ones.
// They only differ in the order of the list. Ties go by the alphabet. scripts/search_graph.py does the same for the checker,
// written separately.

export type Item = { at: string; path: string[]; g: number };
export type Step = { take: Item; waiting: Item[]; done: string[]; added: string[]; goal: boolean };
/** "queue" takes the oldest, "stack" the newest, a function the smallest */
export type Order = "queue" | "stack" | ((i: Item) => number);

export function neighbours(g: string) {
  const out: Record<string, [string, number][]> = {};
  const add = (u: string, v: string, w: number) => { (out[u] ??= []).push([v, w]); out[v] ??= []; };
  for (const e of parseEdges(g)) { const w = e.w === undefined ? 1 : Number(e.w); add(e.u, e.v, w); if (!e.one) add(e.v, e.u, w); }
  for (const k of Object.keys(out)) out[k].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return out;
}

/** `remember` false adds every neighbour again and again (tree search). With a function as order, a cheaper way to a waiting
 *  state replaces the old one, and with `reopen` a finished state can come back too. */
export function search(g: string, start: string, goal: string, order: Order, { remember = true, reopen = false, cap = 40 } = {}): Step[] {
  const next = neighbours(g), steps: Step[] = [], done: string[] = [], best: Record<string, number> = { [start]: 0 };
  let waiting: Item[] = [{ at: start, path: [start], g: 0 }];
  while (waiting.length && steps.length < cap) {
    if (typeof order === "function") waiting.sort((a, b) => order(a) - order(b) || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
    const take = waiting[0];
    waiting = waiting.slice(1);
    if (!done.includes(take.at)) done.push(take.at);
    if (take.at === goal) { steps.push({ take, waiting: [...waiting], done: [...done], added: [], goal: true }); break; }
    const fresh: Item[] = [];
    for (const [v, w] of next[take.at]) {
      const item = { at: v, path: [...take.path, v], g: take.g + w };
      if (remember) {
        const known = best[v] !== undefined, better = typeof order === "function" && item.g < (best[v] ?? Infinity) - 1e-9;
        if (known && !better) continue;
        if (known && done.includes(v)) { if (!reopen) continue; done.splice(done.indexOf(v), 1); }
        waiting = waiting.filter((x) => x.at !== v);
        best[v] = item.g;
      }
      fresh.push(item);
    }
    waiting = order === "stack" ? [...fresh, ...waiting] : [...waiting, ...fresh];
    if (typeof order === "function") waiting.sort((a, b) => order(a) - order(b) || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
    steps.push({ take, waiting: [...waiting], done: [...done], added: fresh.map((f) => f.at), goal: false });
  }
  return steps;
}
