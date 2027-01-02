// The small diffusion networks, run live in the browser. Weights and schedule: src/data/diffNets.json, written by
// scripts/diff_cases.py. The arithmetic is the same as in that script, line by line.
import nets from "@/data/diffNets.json";
import { bell } from "@/lib/dice";

export type Net = [number[][], number[]][];
export const N = nets as unknown as Record<string, unknown>;
/** share of the picture's variance that is left after step t (1 to 200) */
export const LEFT = N.left as number[];
export const T = 200;
export const net = (name: string) => N[name] as Net;

export function clock(t: number) { const f = Array.from({ length: 8 }, (_, i) => Math.exp((i / 7) * Math.log(200))), a = f.map((v) => (t / T) * v); return [...a.map(Math.sin), ...a.map(Math.cos)]; }
export function guess(n: Net, x: number[], t: number, label?: number, labels = 0) {
  let h = [...x, ...clock(t), ...Array.from({ length: labels }, (_, i) => (i === label ? 1 : 0))];
  n.forEach(([W, b], k) => { const o = W.map((w, i) => { let s = b[i]; for (let j = 0; j < w.length; j++) s += w[j] * h[j]; return s; }); h = k < n.length - 1 ? o.map((v) => v / (1 + Math.exp(-v))) : o; });
  return h;
}
export type How = { steps: number; dice?: number; label?: number; labels?: number; push?: number; not?: number; clip?: boolean };
/** one way from pure noise to a sample; returns every stop */
export function draw(n: Net, d: number, r: () => number, { steps, dice = 0, label, labels = 0, push = 0, not, clip = false }: How) {
  let x = Array.from({ length: d }, () => bell(r)); const way = [x];
  const ts = Array.from({ length: steps + 1 }, (_, i) => Math.round(T - (T * i) / steps));
  for (let i = 0; i < steps; i++) {
    const A = LEFT[ts[i] - 1], B = ts[i + 1] > 0 ? LEFT[ts[i + 1] - 1] : 1;
    let e = guess(n, x, ts[i], label, labels);
    if (label !== undefined && push) { const o = guess(n, x, ts[i], not ?? labels - 1, labels); e = e.map((v, j) => v + push * (v - o[j])); }
    let p = x.map((v, j) => (v - Math.sqrt(1 - A) * e[j]) / Math.sqrt(A));
    if (clip) { p = p.map((v) => Math.max(-1, Math.min(1, v))); e = x.map((v, j) => (v - Math.sqrt(A) * p[j]) / Math.sqrt(1 - A)); }
    const s = dice * Math.sqrt(Math.max(0, ((1 - B) / (1 - A)) * (1 - A / B))), k = Math.sqrt(Math.max(0, 1 - B - s * s));
    x = p.map((v, j) => Math.sqrt(B) * v + k * e[j] + (s ? s * bell(r) : 0)); way.push(x);
  }
  return way;
}
/** the digits live between -1 and 1 in here; as 8 rows from 0 to 1 */
export const asPicture = (x: number[]) => Array.from({ length: 8 }, (_, i) => x.slice(i * 8, i * 8 + 8).map((v) => Math.round(Math.max(0, Math.min(1, (v + 1) / 2)) * 100) / 100));
