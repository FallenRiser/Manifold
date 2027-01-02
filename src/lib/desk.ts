// The capstone "It worked on my desk", live in the browser: a pen, the steps before the network, and the networks themselves. The same
// steps as in scripts/desk_cases.py, line by line.
import raw from "@/data/deskNets.json";

export type Grid = number[][];
type Layer = number[][];                                    // one row of weights for each unit, and a last row with the offsets
const N = raw as unknown as { desk: Layer[]; office: Layer[][]; digits: [string, number][]; mean: number[]; "mean of each": string[][]; photos: string[][]; known: string[] };
export const SIDE = 160, INK = 0.305;
const hex = (s: string) => [...s].map((c) => "0123456789abcdefg".indexOf(c) / 16);
/** thirty digits from the desk that the networks haven't seen: 64 numbers from 0 to 1, and which digit it is */
export const DESK = () => N.digits.map(([s, y]) => ({ v: hex(s), y }));
export const MEANS = () => N["mean of each"].map(([s]) => hex(s));
export const PHOTOS = () => N.photos.map((p) => p.map((r) => [...r].map((c) => parseInt(c, 36) / 35)));
export const rows8 = (v: number[]): Grid => Array.from({ length: 8 }, (_, i) => v.slice(i * 8, i * 8 + 8));

// ---------------------------------------------------------------- the pen
export type Stroke = [number, number][];                    // points from 0 to 1 on the canvas
/** strokes become a picture of 160 by 160: 1 is ink */
export function rasterise(S: Stroke[], pen = 9): Grid {
  const P: Grid = Array.from({ length: SIDE }, () => new Array(SIDE).fill(0)), h = pen / 2 + 0.5;
  for (const s of S) for (let k = 0; k < Math.max(1, s.length - 1); k++) {
    const [ax, ay] = [s[k][0] * SIDE, s[k][1] * SIDE], q = s[Math.min(s.length - 1, k + 1)], dx = q[0] * SIDE - ax, dy = q[1] * SIDE - ay, L = Math.max(1e-6, dx * dx + dy * dy);
    const y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - h)), y1 = Math.min(SIDE - 1, Math.ceil(Math.max(ay, ay + dy) + h)), x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - h)), x1 = Math.min(SIDE - 1, Math.ceil(Math.max(ax, ax + dx) + h));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)), v = h - Math.hypot(x - ax - t * dx, y - ay - t * dy); if (v > P[y][x]) P[y][x] = Math.min(1, v); }
  }
  return P;
}

// ---------------------------------------------------------------- the steps before the network
export function crop(P: Grid): Grid {
  const r = P.map((q, i) => (Math.max(...q) > 0.3 ? i : -1)).filter((i) => i >= 0), c = P[0].map((_, j) => (P.some((q) => q[j] > 0.3) ? j : -1)).filter((j) => j >= 0);
  return r.length ? P.slice(r[0], r[r.length - 1] + 1).map((q) => q.slice(c[0], c[c.length - 1] + 1)) : [[0]];
}
export function fitBox(P: Grid, keep = true, centre = true, n = 32): boolean[][] {
  const h = P.length, w = P[0].length, k = n / Math.max(h, w), H = keep ? Math.max(1, Math.round(h * k)) : n, W = keep ? Math.max(1, Math.round(w * k)) : n, a = centre ? Math.floor((n - H) / 2) : 0, b = centre ? Math.floor((n - W) / 2) : 0;
  const B = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) B[a + i][b + j] = P[Math.min(h - 1, Math.floor(((i + 0.5) * h) / H))][Math.min(w - 1, Math.floor(((j + 0.5) * w) / W))] > 0.5;
  return B;
}
const share = (B: boolean[][]) => B.reduce((s, r) => s + r.filter(Boolean).length, 0);
/** for each pixel, the distance to the nearest true one */
function far(B: boolean[][]) { const p: [number, number][] = []; B.forEach((r, i) => r.forEach((v, j) => v && p.push([i, j]))); return B.map((r, i) => r.map((_, j) => { let m = 1e9; for (const [a, b] of p) { const d = (a - i) ** 2 + (b - j) ** 2; if (d < m) m = d; } return Math.sqrt(m); })); }
/** grow or shrink the strokes until there's as much ink as in training */
export function matchInk(B: boolean[][], target = INK): boolean[][] {
  const n = B.length * B[0].length, have = share(B); if (!have) return B;
  const grow = have < target * n, d = far(grow ? B : B.map((r) => r.map((v) => !v))); let best = B, gap = Math.abs(have - target * n);
  for (let r = 1; r < 7.1; r += 0.25) { const Q = d.map((q) => q.map((v) => (grow ? v <= r : v > r))), g = Math.abs(share(Q) - target * n); if (g < gap) { best = Q; gap = g; } }
  return best;
}
/** count the ink in blocks of 4 by 4: 64 numbers from 0 to 1 */
export const count = (B: boolean[][]) => Array.from({ length: 64 }, (_, k) => { const y = Math.floor(k / 8) * 4, x = (k % 8) * 4; let s = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) s += B[y + i][x + j] ? 1 : 0; return s / 16; });
/** the whole canvas, squeezed to 8 by 8 */
export const whole = (P: Grid) => { const k = P.length / 8; return Array.from({ length: 64 }, (_, q) => { const y = Math.floor(q / 8) * k, x = (q % 8) * k; let s = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += P[y + i][x + j]; return s / (k * k); }); };
export type How = { cropped?: boolean; keep?: boolean; centre?: boolean; matched?: boolean };
export const prepare = (P: Grid, { cropped = true, keep = true, centre = true, matched = true }: How = {}) => { const B = fitBox(cropped ? crop(P) : P, keep, centre); return count(matched ? matchInk(B) : B); };
export const STEPS = [
  { key: "the whole canvas", name: "squeeze the whole canvas", f: whole },
  { key: "cropped and stretched", name: "crop, stretch to fill", f: (P: Grid) => prepare(P, { keep: false, matched: false }) },
  { key: "cropped, shape kept", name: "crop, keep the shape", f: (P: Grid) => prepare(P, { matched: false }) },
  { key: "and the ink matched", name: "and match the ink", f: (P: Grid) => prepare(P) },
] as const;

// ---------------------------------------------------------------- the networks
const forward = (net: Layer[], v: number[]) => { let h = v; net.forEach((L, k) => { const b = L[L.length - 1]; h = L.slice(0, -1).map((w, i) => { let s = b[i]; for (let j = 0; j < w.length; j++) s += w[j] * h[j]; return k < net.length - 1 ? Math.max(0, s) : s; }); }); return h; };
const soft = (z: number[]) => { const m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
/** the chances of the ten digits. 'desk': the network of the first day. 'office': three networks that also learned 100 drawings */
export const read = (v: number[], who: "desk" | "office" = "desk") => { const M = who === "desk" ? [N.desk] : N.office, P = M.map((m) => soft(forward(m, v))); return P[0].map((_, k) => P.reduce((s, p) => s + p[k], 0) / P.length); };
export const top = (p: number[]) => { const k = p.indexOf(Math.max(...p)); return { digit: k, sure: p[k] }; };

let known: number[][] | null = null;
/** the most similar digit from training, and how far away it is */
export function nearestKnown(v: number[]) { known ??= N.known.map(hex); let best = known[0], m = 1e9; for (const k of known) { let d = 0; for (let i = 0; i < 64 && d < m; i++) d += (k[i] - v[i]) ** 2; if (d < m) { m = d; best = k; } } return { d: Math.sqrt(m), v: best }; }

// ---------------------------------------------------------------- drawings to begin with, and the reader's own
export const SAMPLE: Record<number, Stroke[]> = {
  1: [[[0.4, 0.38], [0.52, 0.24], [0.52, 0.76]]],
  4: [[[0.4, 0.26], [0.38, 0.52], [0.66, 0.53]], [[0.61, 0.25], [0.59, 0.77]]],
  7: [[[0.36, 0.27], [0.64, 0.26], [0.47, 0.77]]],
};
export type Drawing = { s: Stroke[]; y: number };
const KEY = "desk.drawings";
export const loadDrawings = (): Drawing[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
export const saveDrawings = (D: Drawing[]) => { try { localStorage.setItem(KEY, JSON.stringify(D.map((d) => ({ y: d.y, s: d.s.map((q) => q.map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000])) })))); } catch { /* private window: the drawings live only as long as the page */ } };
