// Small least-squares tools for the labs that fit real models in the page.

/** a seeded random number generator in [0, 1), the same on the server and in the browser */
export function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** one draw from the standard normal */
export function normal(rand: () => number) {
  const u = Math.max(1e-12, rand()), v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
export const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
export const spread = (a: number[]) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };
export const rmse = (a: number[], b: number[]) => Math.sqrt(mean(a.map((v, i) => (v - b[i]) ** 2)));

/** Legendre polynomials 0..d at x in [-1, 1]: the same curves as 1, x, x²… without the rounding trouble */
export function legendre(x: number, d: number): number[] {
  const p = [1, x];
  for (let k = 1; k < d; k++) p.push(((2 * k + 1) * x * p[k] - k * p[k - 1]) / (k + 1));
  return p.slice(0, d + 1);
}

/** Weights that minimise |Xw - y|² + lam·|w|², with the first `free` weights unpenalised. By QR, so badly conditioned columns are fine. */
export function leastSquares(X: number[][], y: number[], lam = 0, free = 1): number[] {
  const p = X[0].length, A = X.map((r) => [...r]), b = [...y], s = Math.sqrt(lam);
  if (lam) for (let j = free; j < p; j++) { A.push(Array.from({ length: p }, (_, k) => (k === j ? s : 0))); b.push(0); }
  const n = A.length;
  for (let j = 0; j < p; j++) {
    const v = Array.from({ length: n - j }, (_, i) => A[i + j][j]);
    const norm = Math.sqrt(dot(v, v));
    if (!norm) continue;
    v[0] += v[0] > 0 ? norm : -norm;
    const vv = dot(v, v);
    for (let k = j; k <= p; k++) {
      let t = 0;
      for (let i = 0; i < v.length; i++) t += v[i] * (k < p ? A[i + j][k] : b[i + j]);
      t = (2 * t) / vv;
      for (let i = 0; i < v.length; i++) if (k < p) A[i + j][k] -= t * v[i]; else b[i + j] -= t * v[i];
    }
  }
  const w = new Array(p).fill(0);
  for (let j = p - 1; j >= 0; j--) {
    let t = b[j];
    for (let k = j + 1; k < p; k++) t -= A[j][k] * w[k];
    w[j] = A[j][j] ? t / A[j][j] : 0;
  }
  return w;
}

/** the inverse of XᵀX, one least-squares solve per column of the identity */
export function gramInverse(X: number[][]): number[][] {
  const p = X[0].length, G = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((s, r) => s + r[i] * r[j], 0)));
  const cols = G.map((_, i) => leastSquares(G, G.map((__, j) => (i === j ? 1 : 0))));
  return G.map((_, i) => cols.map((c) => c[i]));
}
