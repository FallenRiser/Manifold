// Convolution for the labs of the "Convolutional networks" track: the plain sliding sum, and small networks trained by
// scripts/conv_cases.py that run live in the page. Same way of packing weights as in lib/recur.ts.
import raw from "@/data/convNets.json";

export type Grid = number[][];
type Packed = [number[], number, string];
const nets = raw as unknown as Record<string, Packed[]> & { digits: [string, number][] };

/** lays a window over a picture, place by place */
export function slide(P: Grid, W: Grid, pad = 0, stride = 1): Grid {
  const h = P.length, w = P[0].length, a = W.length, b = W[0].length, at = (y: number, x: number) => (y < 0 || x < 0 || y >= h || x >= w ? 0 : P[y][x]), out: Grid = [];
  for (let y = -pad; y + a <= h + pad; y += stride) { const r: number[] = []; for (let x = -pad; x + b <= w + pad; x += stride) { let s = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) s += W[i][j] * at(y + i, x + j); r.push(s); } out.push(r); }
  return out;
}
export const outSize = (n: number, k: number, p: number, s: number) => Math.floor((n + 2 * p - k) / s) + 1;
export const relu = (g: Grid) => g.map((r) => r.map((v) => Math.max(0, v)));
/** the largest (or mean) value of each square of `k` pixels */
export function pool(P: Grid, k = 2, how: "max" | "mean" = "max"): Grid {
  return Array.from({ length: Math.floor(P.length / k) }, (_, y) => Array.from({ length: Math.floor(P[0].length / k) }, (_, x) => { const v = []; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) v.push(P[y * k + i][x * k + j]); return how === "max" ? Math.max(...v) : v.reduce((a, b) => a + b, 0) / v.length; }));
}

/** the test digits of the labs, 8 by 8, values from 0 to 1 */
export const DIGITS = () => nets.digits.map(([s, y]) => ({ y, px: Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => "0123456789abcdefg".indexOf(s[i * 8 + j]) / 16)) }));
/** a digit on a canvas of 20 by 20, its top left corner at (top, left) */
export const place = (px: Grid, top: number, left: number, side = 20): Grid => Array.from({ length: side }, (_, y) => Array.from({ length: side }, (_, x) => px[y - top]?.[x - left] ?? 0));

const seen = new Map<string, { shape: number[]; w: Float32Array }[]>();
function open(name: string) {
  let n = seen.get(name);
  if (!n) { n = nets[name].map(([shape, unit, s]) => { const t = atob(s), w = new Float32Array(t.length); for (let i = 0; i < t.length; i++) w[i] = ((t.charCodeAt(i) << 24) >> 24) * unit; return { shape, w }; }); seen.set(name, n); }
  return n;
}
export const weightsOf = (name: string) => open(name).reduce((a, p) => a + p.w.length, 0);
/** the first layer's windows of a trained network */
export const windows = (name: string): Grid[] => { const { shape: [n, , a, b], w } = open(name)[0]; return Array.from({ length: n }, (_, f) => Array.from({ length: a }, (_, i) => Array.from({ length: b }, (_, j) => w[f * a * b + i * b + j]))); };
const soft = (z: number[]) => { const m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };

function layer(maps: Grid[], W: { shape: number[]; w: Float32Array }, B: { w: Float32Array }): Grid[] {
  const [n, c, a, b] = W.shape, h = maps[0].length, w = maps[0][0].length, p = (a - 1) / 2;
  return Array.from({ length: n }, (_, f) => { const out: Grid = Array.from({ length: h }, () => new Array(w).fill(B.w[f])); for (let k = 0; k < c; k++) for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const v = W.w[((f * c + k) * a + i) * b + j]; for (let y = Math.max(0, p - i); y < Math.min(h, h + p - i); y++) for (let x = Math.max(0, p - j); x < Math.min(w, w + p - j); x++) out[y][x] += v * maps[k][y + i - p][x + j - p]; } return relu(out); });
}
/** a trained convolutional network on one picture, with every map on the way */
export function look(name: string, P: Grid) {
  const [w1, b1, w2, b2, w3, b3] = open(name), first = layer([P], w1, b1), small = first.map((m) => pool(m)), second = layer(small, w2, b2), last = second.map((m) => pool(m)), top = last.map((m) => Math.max(...m.flat()));
  const z = Array.from({ length: 10 }, (_, c) => b3.w[c] + top.reduce((s, v, k) => s + v * w3.w[c * top.length + k], 0));
  return { first, small, second, last, top, chances: soft(z) };
}
/** a trained plain network on one picture */
export function plain(name: string, P: Grid) {
  const p = open(name); let x: number[] = P.flat();
  for (let l = 0; l < p.length; l += 2) { const [n, m] = p[l].shape, y = new Array(n).fill(0); for (let i = 0; i < n; i++) { let s = p[l + 1].w[i]; for (let j = 0; j < m; j++) s += p[l].w[i * m + j] * x[j]; y[i] = l + 2 < p.length ? Math.max(0, s) : s; } x = y; }
  return { chances: soft(x) };
}
