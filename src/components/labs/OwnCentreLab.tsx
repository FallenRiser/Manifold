"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Keys, Tile, row, say, r2 } from "@/components/labKit";
import { Handle, Plane, planeOf, type V } from "@/components/plane";

// Nine points, one far away. Where is their centre? It depends on how a distance is counted. Everything is worked out live:
// the shading is the total distance from every place, darker is less.
export const NINE: V[] = [[1, 2], [2, 4], [2, 1], [3, 3], [3, 5], [4, 2], [4, 4], [5, 3], [10, 9]];
export type Way = "squared" | "straight" | "blocks" | "largest";
const D: Record<Way, (a: number, b: number) => number> = {
  squared: (a, b) => a * a + b * b,
  straight: (a, b) => Math.hypot(a, b),
  blocks: (a, b) => Math.abs(a) + Math.abs(b),
  largest: (a, b) => Math.max(Math.abs(a), Math.abs(b)),
};
export const total = (k: Way, [x, y]: V) => NINE.reduce((s, [a, b]) => s + D[k](a - x, b - y), 0);
export function centre(k: Way): V {
  let best: V = [0, 0], low = Infinity;
  for (let i = 0; i <= 110; i++) for (let j = 0; j <= 100; j++) { const t = total(k, [i / 10, j / 10]); if (t < low - 1e-9) { low = t; best = [i / 10, j / 10]; } }
  return best;
}
const TOLD: Record<Way, string> = {
  squared: "This is the average of the nine points. The one far away pulls hard, because its distance counts squared.",
  straight: "The one far away hardly matters now. No formula gives this point, you have to search for it.",
  blocks: "This is the middle value in each direction, 3 across and 3 up: the median. The far point could stand anywhere up there, and nothing would change.",
  largest: "Only the larger of the two gaps counts. A strange centre, and a rare choice.",
};
const mean: V = [r2(NINE.reduce((s, p) => s + p[0], 0) / 9), r2(NINE.reduce((s, p) => s + p[1], 0) / 9)];

export function OwnCentreLab() {
  const [k, setK] = useState<Way>("squared"), [c, setC] = useState<V>([7, 6]), p = planeOf([-0.8, 11], [-0.8, 10], 38);
  const { low, cells } = useMemo(() => {
    const b = centre(k), lo = total(k, b), T: [number, number, number][] = [];
    for (let i = 0; i < 22; i++) for (let j = 0; j < 20; j++) T.push([i / 2, j / 2, total(k, [i / 2 + 0.25, j / 2 + 0.25]) / lo]);
    return { low: lo, cells: T };
  }, [k]);
  const here = total(k, c), over = here / low - 1, near = over < 0.012;
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose<Way> label="how distance is counted" value={k} options={[["squared", "straight line, squared"], ["straight", "straight line"], ["blocks", "city blocks"], ["largest", "the larger gap"]] as const} onChange={setK} />
      <div style={{ height: 12 }} />
      <Keys items={[{ ink: "var(--ink)", name: "the nine points", dot: true }, { ink: "var(--lab)", name: "your centre, drag it", dot: true }, { ink: "var(--mark-data)", name: "their average", dot: true }]} />
      <Plane p={p} label={`Nine points and your centre at ${c[0]}, ${c[1]}`} max={440} ticks={2}>
        {cells.map(([x, y, v], i) => <rect key={i} x={p.X(x)} y={p.Y(y + 0.5)} width={19} height={19} fill="var(--lab)" opacity={r2(Math.max(0, 0.42 - 0.42 * Math.min(1, (v - 1) / 1.2)))} />)}
        {NINE.map((q, i) => <line key={i} x1={p.X(q[0])} y1={p.Y(q[1])} x2={p.X(c[0])} y2={p.Y(c[1])} stroke="var(--lab)" strokeWidth={1.2} opacity={0.55} />)}
        {NINE.map((q, i) => <circle key={i} cx={p.X(q[0])} cy={p.Y(q[1])} r={6} fill="var(--ink)" />)}
        <circle cx={p.X(mean[0])} cy={p.Y(mean[1])} r={7} fill="none" stroke="var(--mark-data)" strokeWidth={3} />
        <Handle p={p} at={c} set={setC} label="your centre" ink="var(--lab)" step={0.25} />
      </Plane>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="total distance to your centre" value={here < 100 ? here.toFixed(1) : Math.round(here)} />
        <Tile label="above the lowest possible" value={`${(over * 100).toFixed(over < 0.1 ? 1 : 0)}%`} color={near ? "var(--good)" : undefined} />
      </div>
      <div role="status" style={say}>{near ? TOLD[k] : "Drag your centre to the darkest place. The darker the ground, the smaller the total."}</div>
    </LabBox>
  );
}
