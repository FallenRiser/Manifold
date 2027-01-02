"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Plane, Tags, planeOf, type V } from "@/components/plane";
import { mulberry32, normal } from "@/lib/fit";

// A model with two weights, and answers of which a few are wrong by a mile. Three optimisers see the same batches of 8. "Our own"
// cuts the slope of every single example to a length of 2 before averaging. Distances are means over 40 runs.

export const TRUE: V = [2, 1], STEPS = 400, BATCH = 8;
export type Way = "sgd" | "adam" | "own";
export const WAYS: Record<Way, { name: string; ink: string; text: string; rate: number }> = { sgd: { name: "plain descent", ink: "var(--mark-regression)", text: "var(--c-regression)", rate: 0.03 }, adam: { name: "Adam", ink: "var(--mark-neural)", text: "var(--c-neural)", rate: 0.03 }, own: { name: "our own", ink: "var(--mark-trees)", text: "var(--c-trees)", rate: 0.05 } };
export function train(way: Way, share: number, seed: number) {
  const r = mulberry32(seed), w: V = [0, 0], m = [0, 0], v = [0, 0], path: V[] = [[0, 0]];
  for (let k = 1; k <= STEPS; k++) {
    const g = [0, 0];
    for (let i = 0; i < BATCH; i++) {
      const x = [normal(r), normal(r)], noise = normal(r) * 0.5, u = r(), wild = normal(r) * 40, y = TRUE[0] * x[0] + TRUE[1] * x[1] + noise + (u < share ? wild : 0), e = w[0] * x[0] + w[1] * x[1] - y;
      const s = [e * x[0], e * x[1]], l = Math.hypot(s[0], s[1]), c = way === "own" ? Math.min(1, 2 / (l + 1e-12)) : 1;
      g[0] += (c * s[0]) / BATCH; g[1] += (c * s[1]) / BATCH;
    }
    const lr = WAYS[way].rate * Math.min(1, 2 * (1 - k / (STEPS + 1)));
    for (let i = 0; i < 2; i++) { if (way === "adam") { m[i] = 0.9 * m[i] + 0.1 * g[i]; v[i] = 0.999 * v[i] + 0.001 * g[i] * g[i]; w[i] -= (lr * (m[i] / (1 - 0.9 ** k))) / (Math.sqrt(v[i] / (1 - 0.999 ** k)) + 1e-8); } else w[i] -= lr * g[i]; }
    path.push([w[0], w[1]]);
  }
  return path;
}
export const miss = (way: Way, share: number, runs = 40) => { let s = 0; for (let q = 1; q <= runs; q++) { const p = train(way, share, q), e = p[p.length - 1]; s += Math.hypot(e[0] - TRUE[0], e[1] - TRUE[1]) / runs; } return s; };
const P = planeOf([-0.7, 3.7], [-0.9, 2.3], 120);

export function WrongLabelsLab() {
  const [q, setQ] = useState(5);
  const share = q / 100, ways = Object.keys(WAYS) as Way[];
  const paths = useMemo(() => ways.map((w) => train(w, share, 3)), [share]), far = useMemo(() => ways.map((w) => miss(w, share)), [share]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <LabBox accent="var(--c-data)">
      <Slider label="answers that are wildly wrong" show={`${q}%`} value={q} min={0} max={20} step={1} onChange={setQ} />
      <Plane p={P} max={540} label="the two weights over time for three optimisers, and the true weights">
        {paths.map((p, i) => <path key={i} d={p.map(([x, y], j) => `${j ? "L" : "M"}${P.X(x).toFixed(1)} ${P.Y(y).toFixed(1)}`).join("")} fill="none" stroke={WAYS[ways[i]].ink} strokeWidth={2.2} strokeLinejoin="round" opacity={0.9} />)}
        <circle cx={P.X(TRUE[0])} cy={P.Y(TRUE[1])} r={13} fill="none" stroke="var(--ink)" strokeWidth={2.4} />
        <circle cx={P.X(TRUE[0])} cy={P.Y(TRUE[1])} r={3.5} fill="var(--ink)" />
        <Tags p={P} labels={[{ at: TRUE, text: "the truth", gap: 18 }, { at: [0, 0], text: "start" }]} />
      </Plane>
      <div style={row}>{ways.map((w, i) => <Tile key={w} label={<span style={{ color: WAYS[w].text }}>{WAYS[w].name}</span>} value={far[i].toFixed(3)} note="away from the truth, on average" />)}</div>
      <div role="status" style={say}>{q === 0 ? "Without wrong answers, all three get there." : far[2] < Math.min(far[0], far[1]) / 2 ? <>Our own rule ends {(Math.min(far[0], far[1]) / far[2]).toFixed(1)} times closer than the better of the other two.</> : "A few wrong answers pull hard."}</div>
    </LabBox>
  );
}
