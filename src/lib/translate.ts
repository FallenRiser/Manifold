import { net, words, step, scores, chances, start, type State } from "@/lib/recur";
import { english } from "@/lib/numberWords";

// The small trained translator of scripts/seq_tasks.py (part "numbers"), live: one GRU reads the English words, a second
// one starts from its last state and writes French words until it writes the full stop.
export const FROM = () => words("numbers/en"), TO = () => words("numbers/fr");
const START = 1, STOP = 2;

export function readNumber(n: number): State {
  const a = net("numbers/read"), v = FROM(); let s = start(a);
  english(n).forEach((w) => { s = step("GRU", a, v.indexOf(w), s); });
  return s;
}
export type Written = { word: string; p: number; top: [string, number][]; forced?: boolean };
/** what it writes, greedily. `force` puts another word in its mouth at one place, and it has to go on from there */
export function write(s0: State, force?: { at: number; word: string }, max = 16): Written[] {
  const b = net("numbers/write"), v = TO(), out: Written[] = []; let s = s0, w = START;
  for (let i = 0; i < max; i++) {
    s = step("GRU", b, w, s);
    const p = chances(scores(b, s.h)), order = p.map((q, j) => [j, q] as const).sort((x, y) => y[1] - x[1]);
    w = force?.at === i ? v.indexOf(force.word) : order[0][0];
    out.push({ word: v[w], p: p[w], top: order.slice(0, 3).map(([j, q]) => [v[j], q]), forced: force?.at === i });
    if (w === STOP) break;
  }
  return out;
}
export const plain = (w: Written[]) => w.filter((q) => q.word !== ".").map((q) => q.word);
