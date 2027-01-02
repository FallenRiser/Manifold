// Attention for the labs of the "Attention & transformers" track: the plain sums, and small transformers trained by
// scripts/attn_cases.py that run live in the page. Same way of packing as in lib/recur.ts.
import raw from "@/data/attnNets.json";

type Table = { rows: number; cols: number; w: Float32Array };
export type Former = { d: number; heads: number; layers: number } & Record<string, Table | number>;
const nets = raw as unknown as Record<string, Record<string, unknown>>;
const seen = new Map<string, Former>();

export function former(name: string): Former {
  let n = seen.get(name);
  if (!n) {
    const out: Record<string, unknown> = {};
    Object.entries(nets[name]).forEach(([k, v]) => {
      if (typeof v === "number") { out[k] = v; return; }
      const [[rows, cols], unit, s] = v as [number[], number, string], t = atob(s), w = new Float32Array(t.length);
      for (let i = 0; i < t.length; i++) w[i] = ((t.charCodeAt(i) << 24) >> 24) * unit;
      out[k] = { rows, cols, w };
    });
    n = out as Former; seen.set(name, n);
  }
  return n;
}
export const vocab = () => (nets as unknown as { vocab: string[] }).vocab;

export const soft = (z: number[]) => { const m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
export const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
/** one query against keys and values, with the scores divided by `by` */
export function attend(q: number[], keys: number[][], values: number[][], by = 1) {
  const scores = keys.map((k) => dot(q, k) / by), w = soft(scores);
  return { scores, w, out: values[0].map((_, j) => values.reduce((s, v, i) => s + w[i] * v[j], 0)) };
}

const T = (n: Former, k: string) => n[k] as Table;
const times = (x: Float32Array, t: Table) => { const out = new Float32Array(t.cols); for (let i = 0; i < t.rows; i++) { const v = x[i]; if (v) for (let j = 0; j < t.cols; j++) out[j] += v * t.w[i * t.cols + j]; } return out; };
const norm = (x: Float32Array, g: Table) => { let m = 0, s = 0; for (const v of x) m += v; m /= x.length; for (const v of x) s += (v - m) ** 2; s = Math.sqrt(s / x.length + 1e-5); return x.map((v, i) => ((v - m) / s) * g.w[i]); };
const plus = (a: Float32Array, b: Float32Array) => a.map((v, i) => v + b[i]);

/** Runs a covered transformer over word numbers. `off` names heads that are switched off, as "layer.head". Returns the
 *  chances of the next word after each word, and every head's weights: maps[layer][head][who asks][who answers]. */
export function think(name: string, ids: number[], off: string[] = []) {
  const n = former(name), { d, heads, layers } = n, dh = d / heads, maps: number[][][][] = [];
  let x = ids.map((id, t) => { const e = T(n, "E").w.subarray(id * d, (id + 1) * d), p = T(n, "P").w; return Float32Array.from(e, (v, i) => v + p[t * d + i]); });
  for (let l = 0; l < layers; l++) {
    const y = x.map((v) => norm(v, T(n, `g${l}`))), q = y.map((v) => times(v, T(n, `Q${l}`))), k = y.map((v) => times(v, T(n, `K${l}`))), v = y.map((u) => times(u, T(n, `V${l}`)));
    const m: number[][][] = Array.from({ length: heads }, () => []);
    x = x.map((old, t) => {
      const mix = new Float32Array(d);
      for (let h = 0; h < heads; h++) {
        const a = h * dh, b = a + dh, w = soft(Array.from({ length: t + 1 }, (_, s) => dot(q[t].subarray(a, b), k[s].subarray(a, b)) / Math.sqrt(dh)));
        m[h].push(w);
        if (!off.includes(`${l}.${h}`)) w.forEach((c, s) => { for (let i = a; i < b; i++) mix[i] += c * v[s][i]; });
      }
      return plus(old, times(mix, T(n, `O${l}`)));
    });
    maps.push(m);
    if (n[`A${l}`]) x = x.map((old) => { const u = times(norm(old, T(n, `h${l}`)), T(n, `A${l}`)), a = T(n, `a${l}`).w, e = T(n, `e${l}`).w; const r = times(u.map((c, i) => Math.max(0, c + a[i])), T(n, `B${l}`)); return plus(old, r.map((c, i) => c + e[i])); });
  }
  const chances = x.map((v) => { const z = times(norm(v, T(n, "g")), T(n, "out")), c = T(n, "c").w; return soft(Array.from(z, (u, i) => u + c[i])); });
  return { chances, maps };
}
