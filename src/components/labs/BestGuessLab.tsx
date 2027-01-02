"use client";

import { useState } from "react";
import { LabBox, Axes, Choose, Keys, Plot, Slider, Tile, row, say, pathOf, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// 41 delivery times and one guess for all of them. Which guess has the smallest average error depends on how a miss is
// counted (scripts/second_cases.py, part "guess"). Everything below is worked out live from the 41 numbers.
const X = (facts.guess as unknown as { times: number[] }).times;
const mean = (f: (x: number) => number) => X.reduce((a, x) => a + f(x), 0) / X.length;
export type Way = "squared" | "absolute" | "nine in ten" | "percent";
export const cost: Record<Way, (c: number) => number> = {
  squared: (c) => mean((x) => (x - c) ** 2),
  absolute: (c) => mean((x) => Math.abs(x - c)),
  "nine in ten": (c) => mean((x) => (x > c ? 9 * (x - c) : c - x)),
  percent: (c) => mean((x) => (100 * Math.abs(x - c)) / x),
};
const GRID = Array.from({ length: 401 }, (_, i) => 5 + i * 0.25);
export const best = (k: Way) => GRID.reduce((b, c) => (cost[k](c) < cost[k](b) - 1e-9 ? c : b), GRID[0]);
const TOLD: Record<Way, string> = {
  squared: "The lowest point is the average. The few long deliveries pull it to the right, because their misses count squared.",
  absolute: "The lowest point is the median: as many deliveries take longer as shorter. The long ones pull no harder than any other.",
  "nine in ten": "A late delivery now costs nine times as much as an early one. The lowest point moves right, to where nine in ten arrive in time.",
  percent: "Being 10 minutes off is 100% on a 10-minute delivery and 10% on a 100-minute one. So it pays to please the short ones, and the best guess is far too low.",
};
const UNIT: Record<Way, string> = { squared: "min²", absolute: "min", "nine in ten": "points", percent: "%" };

export function BestGuessLab() {
  const [k, setK] = useState<Way>("squared"), [c, setC] = useState(40), low = best(k), here = cost[k](c), there = cost[k](low), late = X.filter((x) => x > c).length;
  return (
    <LabBox accent="var(--c-metrics)">
      <Choose<Way> label="how a miss is counted" value={k} options={[["squared", "squared"], ["absolute", "in minutes"], ["nine in ten", "late costs 9 times as much"], ["percent", "in percent"]] as const} onChange={setK} />
      <div style={{ height: 12 }} />
      <Slider label="your one guess for every delivery" show={`${c} minutes`} value={c} min={8} max={80} step={1} onChange={setC} />
      <div style={{ height: 8 }} />
      <Keys items={[{ ink: "var(--lab)", name: "average error of each guess" }, { ink: "var(--ink)", name: "your guess" }, { ink: "var(--mark-data)", name: "one delivery", dot: true }]} />
      <Plot h={250} label={`Average error for every guess, counted ${k}. Your guess is ${c} minutes`}>{(w) => {
        const b = { l: 14, r: w - 14, t: 14, b: 176 }, x = (v: number) => b.l + ((v - 5) / 80) * (b.r - b.l), G = GRID.filter((g) => g <= 85), hi = Math.max(cost[k](8), cost[k](85)) * 1.05, y = (v: number) => b.b - (v / hi) * (b.b - b.t);
        return (
          <>
            <Axes x={x} y={y} box={{ ...b, b: 214 }} xs={[10, 20, 30, 40, 50, 60, 70, 80]} xName="minutes" />
            <path d={pathOf(G.map((g) => [x(g), y(cost[k](g))] as const))} fill="none" stroke="var(--lab)" strokeWidth={2.6} />
            {X.map((t, i) => { const same = X.slice(0, i).filter((u) => u === t).length; return t <= 85 && <circle key={i} cx={r2(x(t))} cy={206 - same * 7} r={3.4} fill="var(--mark-data)" opacity={0.85} />; })}
            <line x1={r2(x(c))} x2={r2(x(c))} y1={b.t} y2={214} stroke="var(--ink)" strokeWidth={2} />
            <circle cx={r2(x(c))} cy={r2(y(here))} r={6} fill="var(--ink)" />
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="your average error" value={<>{here < 10 ? here.toFixed(1) : Math.round(here)} <span style={{ fontSize: 14 }}>{UNIT[k]}</span></>} />
        <Tile label="above the lowest possible" value={`${Math.round((here / there - 1) * 100)}%`} color={here / there < 1.005 ? "var(--good)" : undefined} />
        <Tile label="arrive later than you said" value={`${late} of ${X.length}`} />
      </div>
      <div role="status" style={say}>{here / there < 1.005 ? TOLD[k] : c < low ? "The curve still falls to the right. Go on." : "The curve falls to the left. Go back a little."}</div>
    </LabBox>
  );
}
