// Recurrent networks for the labs of the "Recurrent networks" track: one unit that can be worked out by hand, and small
// networks trained by scripts/seq_tasks.py. Their weights are whole numbers from -127 to 127 with one scale for each table.
import raw from "@/data/seqNets.json";

type Packed = [number[], number, string];
type Table = { rows: number; cols: number; w: Float32Array };
export type Net = { d: number } & Record<string, Table>;
const nets = raw as unknown as Record<string, unknown>;

const bytes = (s: string) => { const t = atob(s), out = new Int8Array(t.length); for (let i = 0; i < t.length; i++) out[i] = (t.charCodeAt(i) << 24) >> 24; return out; };
function open(p: Record<string, Packed | number>): Net {
  const out: Record<string, unknown> = { d: p.d };
  Object.entries(p).forEach(([k, v]) => { if (k !== "d") { const [[rows, cols], unit, s] = v as Packed; out[k] = { rows, cols, w: Float32Array.from(bytes(s), (x) => x * unit) }; } });
  return out as Net;
}
const seen = new Map<string, Net>();
/** a trained network by its address in seqNets.json, such as "GRU" or "numbers/read" */
export function net(at: string): Net {
  let n = seen.get(at);
  if (!n) { n = open(at.split("/").reduce((o, k) => (o as Record<string, unknown>)[k], nets as unknown) as Record<string, Packed>); seen.set(at, n); }
  return n;
}
export const words = (at: string) => at.split("/").reduce((o, k) => (o as Record<string, unknown>)[k], nets as unknown) as string[];

/** a row of numbers times a table, added to `out` */
const times = (x: ArrayLike<number>, t: Table, out: Float32Array) => { for (let i = 0; i < t.rows; i++) { const v = x[i]; if (v) for (let j = 0; j < t.cols; j++) out[j] += v * t.w[i * t.cols + j]; } return out; };
const sig = (v: number) => 1 / (1 + Math.exp(-v));
export type State = { h: Float32Array; c?: Float32Array; gates?: Record<string, Float32Array> };
export const start = (n: Net): State => ({ h: new Float32Array(n.d), c: new Float32Array(n.d) });
export const letter = (n: Net, i: number) => n.E.w.subarray(i * n.E.cols, (i + 1) * n.E.cols);

export function step(kind: "RNN" | "GRU" | "LSTM", n: Net, word: number, s: State): State {
  const d = n.d, a = times(letter(n, word), n.W0, new Float32Array(n.W0.cols)), h = new Float32Array(d);
  for (let i = 0; i < a.length; i++) a[i] += n.b0.w[i];
  const u = times(s.h, n.U0, new Float32Array(n.U0.cols));
  if (kind === "RNN") { for (let i = 0; i < d; i++) h[i] = Math.tanh(a[i] + u[i]); return { h }; }
  if (kind === "GRU") {
    const z = new Float32Array(d);
    for (let i = 0; i < d; i++) { const r = sig(a[i] + u[i]); z[i] = sig(a[d + i] + u[d + i]); h[i] = z[i] * s.h[i] + (1 - z[i]) * Math.tanh(a[2 * d + i] + r * u[2 * d + i]); }
    return { h, gates: { keep: z } };
  }
  const c = new Float32Array(d), f = new Float32Array(d), w = new Float32Array(d), o = new Float32Array(d);
  for (let i = 0; i < d; i++) {
    w[i] = sig(a[i] + u[i]); f[i] = sig(a[d + i] + u[d + i]); o[i] = sig(a[3 * d + i] + u[3 * d + i]);
    c[i] = f[i] * s.c![i] + w[i] * Math.tanh(a[2 * d + i] + u[2 * d + i]); h[i] = o[i] * Math.tanh(c[i]);
  }
  return { h, c, gates: { keep: f, write: w, show: o } };
}
export const scores = (n: Net, h: ArrayLike<number>) => { const z = times(h, n.O, new Float32Array(n.O.cols)); for (let i = 0; i < z.length; i++) z[i] += n.c.w[i]; return z; };
export const chances = (z: ArrayLike<number>) => { const v = Array.from(z), m = Math.max(...v), e = v.map((x) => Math.exp(x - m)), s = e.reduce((a, b) => a + b, 0); return e.map((x) => x / s); };

// ---- sentences: a subject, some phrases in between, and a verb that has to match
export const NOUNS = ["dog", "cat", "king", "bird", "child", "friend", "teacher", "sailor"];
export const many = (n: string) => (n === "child" ? "children" : n + "s");
export const PLACES = ["near", "behind", "with", "under"];
/** the subject, then phrases whose nouns are all of the other number, the hardest case */
export const sentence = (plural: boolean, gap: number, same = false) => {
  const s = ["the", plural ? many("dog") : "dog"];
  for (let i = 0; i < gap; i++) { const n = NOUNS[(i * 3 + 1) % 8], p = same ? plural : !plural; s.push(PLACES[i % 4], "the", p ? many(n) : n); }
  return s;
};
/** what a trained network answers after a sentence: the chance that the verb is plural, and all its states on the way */
export function read(name: "tiny" | "RNN" | "GRU" | "LSTM", text: string[]) {
  const n = net(name), v = words("vocab"), kind = name === "tiny" ? "RNN" : name, path: State[] = [start(n)];
  text.forEach((w) => path.push(step(kind, n, v.indexOf(w), path[path.length - 1])));
  return { path, plural: path.map((s) => chances(scores(n, s.h))[1]) };
}

// ---- one unit: the state is a single number between -1 and 1
/** +1 for a plural noun, -1 for a singular one, 0 for every other word */
export const sign = (w: string) => (NOUNS.includes(w) ? -1 : NOUNS.some((n) => many(n) === w) ? 1 : 0);
export function oneUnit(xs: number[], w: number, u: number, h0 = 0) { const h = [h0]; xs.forEach((x) => h.push(Math.tanh(w * x + u * h[h.length - 1]))); return h; }
