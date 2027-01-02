// Small graphs for the labs of "Networks on graphs": the karate club, handing labels on, colour refinement. The same rules as in
// scripts/graph_cases.py.
import nets from "@/data/graphNets.json";

export type Edge = readonly [number, number];
export type Club = { edges: Edge[]; side: number[]; at: [number, number][] };
export const CLUB = nets.club as unknown as Club;
export type Molecule = { name: string; n: number; edges: Edge[]; boils: number; guess: number | null; distances: number };
export const MOLECULES = () => (nets as unknown as { molecules: Molecule[] }).molecules;

/** who is connected with whom */
export function friendsOf(n: number, E: readonly Edge[]) { const F = Array.from({ length: n }, () => [] as number[]); for (const [a, b] of E) { F[a].push(b); F[b].push(a); } return F; }
/** one round: everybody takes the mean of themselves and their friends */
export const round = (x: number[], F: number[][]) => x.map((v, i) => (F[i].reduce((s, j) => s + x[j], v)) / (F[i].length + 1));
/** labels handed on: the two labelled people stay at −1 and +1, everybody else takes the mean of their friends and themselves */
export function handOn(F: number[][], a: number, b: number, rounds: number) { let z: number[] = F.map((_, i) => (i === a ? -1 : i === b ? 1 : 0)); for (let k = 0; k < rounds; k++) { z = round(z, F); z[a] = -1; z[b] = 1; } return z; }
/** steps from one node to all others; −1 where no way leads */
export function steps(F: number[][], from: number) { const d = F.map(() => -1); d[from] = 0; const q = [from]; while (q.length) { const i = q.shift()!; for (const j of F[i]) if (d[j] < 0) { d[j] = d[i] + 1; q.push(j); } } return d; }
/** colour refinement: a new number for each different pair of (own colour, bag of the friends' colours); the numbers are shared by both graphs */
export function refine(graphs: number[][][], rounds: number) {
  let C = graphs.map((F) => F.map(() => 0));
  for (let k = 0; k < rounds; k++) { const keys = C.map((c, g) => graphs[g].map((f, i) => `${c[i]}|${f.map((j) => c[j]).sort((p, q) => p - q)}`)), all = [...new Set(keys.flat())].sort(); C = keys.map((q) => q.map((s) => all.indexOf(s))); }
  return C;
}
