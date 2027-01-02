"use client";

import { useState } from "react";
import { LabBox, Axes, Choose, Keys, Plot, Slider, Tile, row, say, pathOf, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// Braking distances, learned between 20 and 100 km/h and asked for up to 160 (scripts/second_cases.py, part "edge").
type Ker = { curve: number[]; inside: number; b: number };
const E = facts.edge as unknown as { dots: [number, number][]; grid: number[]; true: number[]; kernels: Record<string, Ker> };
const KIND = Object.keys(E.kernels);
const TOLD: Record<string, string> = {
  "straight line": "Too stiff inside, and too optimistic outside. But at least it goes on upwards.",
  "polynomial, degree 2": "Physics says that braking distance grows with the square of the speed. This kernel can draw exactly that, so it’s right even where it has seen nothing.",
  "polynomial, degree 6": "Nearly perfect between 20 and 100. Beyond that it shoots off. Try 160.",
  "rbf, wide": "Beyond the data, the curve bends down. It says that a faster car stops sooner.",
  "rbf, narrow": "Beyond the data it forgets everything and goes back to one fixed number, about the average of what it has seen.",
};
export function PastEdgeLab() {
  const [k, setK] = useState("rbf, wide"), [v, setV] = useState(100), i = v / 2, q = E.kernels[k], out = v > 100 || v < 20;
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="kernel" value={k} options={KIND.map((n) => [n, n] as const)} onChange={setK} />
      <div style={{ height: 12 }} />
      <Slider label="speed of the car" show={`${v} km/h`} value={v} min={0} max={160} step={2} onChange={setV} />
      <div style={{ height: 8 }} />
      <Keys items={[{ ink: "var(--lab)", name: "the model" }, { ink: "var(--ink)", name: "the truth", dash: true }, { ink: "var(--mark-data)", name: "a measurement", dot: true }]} />
      <Plot h={290} label={`Metres to stop against speed. At ${v} kilometres per hour the model says ${Math.round(q.curve[i])} metres`}>{(w) => {
        const b = { l: 40, r: w - 12, t: 20, b: 246 }, x = (a: number) => b.l + (a / 160) * (b.r - b.l), y = (m: number) => b.b - ((m + 15) / 225) * (b.b - b.t), stop = q.curve.findIndex((m, j) => j > 50 && m > 210), C = stop < 0 ? q.curve : q.curve.slice(0, stop);
        return (
          <>
            <Axes x={x} y={y} box={b} xs={[0, 20, 60, 100, 130, 160]} ys={[0, 50, 100, 150, 200]} xName="speed in km/h" yName="metres until it stands" />
            <rect x={r2(x(20))} y={b.t} width={r2(x(100) - x(20))} height={b.b - b.t} fill="color-mix(in srgb, var(--lab) 9%, transparent)" />
            <text x={r2(x(60))} y={b.t + 17} textAnchor="middle" fontSize={12.5} fill="var(--muted)">it learned here</text>
            <path d={pathOf(E.grid.map((g, j) => [x(g), y(E.true[j])] as const))} fill="none" stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" />
            {E.dots.map(([a, d], j) => <circle key={j} cx={r2(x(a))} cy={r2(y(d))} r={3.4} fill="var(--mark-data)" />)}
            <path d={pathOf(C.map((m, j) => [x(E.grid[j]), y(m)] as const))} fill="none" stroke="var(--lab)" strokeWidth={2.8} />
            <line x1={r2(x(v))} x2={r2(x(v))} y1={b.t} y2={b.b} stroke="var(--ink)" strokeWidth={1.4} opacity={0.6} />
            {q.curve[i] <= 210 && <circle cx={r2(x(v))} cy={r2(y(q.curve[i]))} r={6} fill="var(--lab)" stroke="var(--canvas)" strokeWidth={2} />}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="the model says" value={`${Math.round(q.curve[i]).toLocaleString("en-US").replace("-", "−")} m`} color={Math.abs(q.curve[i] - E.true[i]) > 12 ? "var(--bad)" : undefined} />
        <Tile label="it really takes" value={`${Math.round(E.true[i])} m`} />
        <Tile label="off, where it learned" value={`${q.inside.toFixed(1)} m`} note="typical miss, 20 to 100 km/h" />
      </div>
      <div role="status" style={say}>{out ? TOLD[k] : "Inside the shaded part, all five agree within a few metres. Now drive faster than anything it has seen."}</div>
    </LabBox>
  );
}
