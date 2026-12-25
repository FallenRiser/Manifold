// Support vector regression solved in the page, for the labs of the SVR track.
//
//   maximise  yᵀβ − ½ βᵀKβ − ε·Σ|βᵢ|   with every |βᵢ| ≤ C
//
// One coordinate at a time gets the right answer in the end, but for C = 100 it needs tens of thousands
// of sweeps, and a lab that stopped after 220 of them once drew a curve that chased the outlier when the
// real one doesn't. So after each few sweeps the points strictly between 0 and C are solved for together,
// and the loop ends only when the duality gap says it's finished.

import { solveLinear } from "@/lib/linear";

export type Svr = { beta: number[]; gap: number; at: (row: number[]) => number };

export function fitSvr(K: number[][], y: number[], C: number, eps: number, tol = 1e-5): Svr {
  const n = y.length, beta = new Array(n).fill(0), Kb = new Array(n).fill(0);
  const put = (i: number, v: number) => { const d = v - beta[i]; if (!d) return; beta[i] = v; for (let j = 0; j < n; j++) Kb[j] += K[j][i] * d; };
  const clip = (v: number) => Math.max(-C, Math.min(C, v));
  const dual = () => beta.reduce((s, b, i) => s + y[i] * b - 0.5 * b * Kb[i] - eps * Math.abs(b), 0);
  const gapNow = () => {
    const quad = beta.reduce((s, b, i) => s + b * Kb[i], 0);
    const loss = y.reduce((s, v, i) => s + Math.max(0, Math.abs(v - Kb[i]) - eps), 0);
    return 0.5 * quad + C * loss - dual();
  };
  let gap = Infinity;
  for (let round = 0; round < 400; round++) {
    for (let sweep = 0; sweep < 6; sweep++) for (let i = 0; i < n; i++) {
      const pull = y[i] - Kb[i] + K[i][i] * beta[i];
      put(i, clip((Math.sign(pull) * Math.max(0, Math.abs(pull) - eps)) / K[i][i]));
    }
    // the points strictly between 0 and C, solved for together; whenever one hits a wall it stops there and the rest go on
    for (let hit = true, k = 0; hit && k < n; k++) {
      const free = beta.map((_, i) => i).filter((i) => Math.abs(beta[i]) > 1e-9 * C && Math.abs(beta[i]) < C * (1 - 1e-9));
      if (!free.length) break;
      const step = solveLinear(free.map((i) => free.map((j) => K[i][j] + (i === j ? 1e-11 : 0))), free.map((i) => y[i] - eps * Math.sign(beta[i]) - Kb[i]));
      const wall = free.map((i, j) => (step[j] > 0 ? (beta[i] > 0 ? C : 0) : beta[i] > 0 ? 0 : -C));
      const reach = free.map((i, j) => (step[j] ? (wall[j] - beta[i]) / step[j] : Infinity));
      const t = Math.min(1, ...reach), before = dual(), old = free.map((i) => beta[i]);
      hit = t < 1;
      free.forEach((i, j) => put(i, reach[j] <= t ? wall[j] : beta[i] + t * step[j]));
      if (!(dual() >= before - 1e-12)) { free.forEach((i, j) => put(i, old[j])); break; }
    }
    gap = gapNow();
    if (gap < tol * Math.max(1, Math.abs(dual()))) break;
  }
  return { beta, gap, at: (row) => row.reduce((s, k, i) => s + k * beta[i], 0) };
}
