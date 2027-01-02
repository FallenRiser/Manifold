// The best path through a chain of hidden states (Viterbi), and how likely each state is at each step (forward and backward).
export type Mat = number[][];

/** E[t][s]: how well state s explains what was seen at step t; A[from][to]; p: the start. Returns the path, the scores and the way back */
export function bestPath(E: Mat, A: Mat, p: number[]) {
  const S: Mat = [p.map((q, s) => q * E[0][s])], back: number[][] = [];
  for (let t = 1; t < E.length; t++) {
    const b = p.map((_, to) => p.reduce((k, _q, from) => (S[t - 1][from] * A[from][to] > S[t - 1][k] * A[k][to] ? from : k), 0));
    back.push(b); S.push(p.map((_, to) => S[t - 1][b[to]] * A[b[to]][to] * E[t][to]));
  }
  const last = S[S.length - 1], path = [last.indexOf(Math.max(...last))];
  for (let t = back.length - 1; t >= 0; t--) path.unshift(back[t][path[0]]);
  return { path, S, back, chance: Math.max(...last) };
}

/** the chance of each state at each step, given everything that was seen */
export function eachStep(E: Mat, A: Mat, p: number[]): Mat {
  const norm = (v: number[]) => { const s = v.reduce((a, b) => a + b, 0) || 1; return v.map((q) => q / s); };
  const f = [norm(p.map((q, s) => q * E[0][s]))];
  for (let t = 1; t < E.length; t++) f.push(norm(p.map((_, to) => p.reduce((s, _q, from) => s + f[t - 1][from] * A[from][to], 0) * E[t][to])));
  let b = p.map(() => 1); const out: Mat = [];
  for (let t = E.length - 1; t >= 0; t--) { out.unshift(norm(f[t].map((q, s) => q * b[s]))); b = norm(p.map((_, from) => p.reduce((s, _q, to) => s + A[from][to] * E[t][to] * b[to], 0))); }
  return out;
}

/** what a row of labels with blanks ("_") says: join what repeats, then drop the blanks */
export const collapse = (path: string[]) => path.filter((c, i) => c !== path[i - 1]).filter((c) => c !== "_");
