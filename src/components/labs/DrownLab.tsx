"use client";

import { useState } from "react";
import { LabBox, Axes, Choose, Plot, Slider, Tile, row, say, pct, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// Three groups in two columns, plus columns of pure noise. k-means sees all columns; the picture shows the two useful ones,
// coloured by what it found (scripts/second_cases.py, part "drown").
type Seen = Record<string, string>;
const F = facts.drown as unknown as { useless: number[]; xy: [number, number][]; y: number[]; points: Record<string, Seen>; found: Record<string, number[][]>; contrast: number[][] };
const INKS = ["var(--mark-space)", "var(--mark-data)", "var(--mark-trees)"], TURNS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

/** names are arbitrary: choose the naming of the found groups that fits the true ones best */
export function named(text: string) {
  const found = [...text].map(Number);
  const best = TURNS.map((t) => ({ t, n: found.filter((g, i) => t[g] === F.y[i]).length })).sort((a, b) => b.n - a.n)[0];
  return { groups: found.map((g) => best.t[g]), right: best.n / found.length };
}
export function DrownLab() {
  const [i, setI] = useState(0), [way, setWay] = useState("as it is"), d = F.useless[i], q = named(F.points[String(d)][way]), at = way.startsWith("every") ? 2 : 0, own = F.contrast[i][at], other = F.contrast[i][at + 1];
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ ...row, marginBottom: 12 }}>
        <Slider label="useless columns added to the two useful ones" show={d} value={i} min={0} max={F.useless.length - 1} step={1} onChange={setI} />
        <Choose label="before clustering" value={way} options={[["as it is", "nothing"], ["every column scaled to the same spread", "scale every column"], ["two PCA columns first", "PCA to two columns"]] as const} onChange={setWay} />
      </div>
      <Plot h={280} label={`300 points in the two useful columns, coloured by the groups found with ${d} useless columns`}>{(w) => {
        const b = { l: 14, r: w - 14, t: 12, b: 268 }, x = (v: number) => b.l + ((v + 5.6) / 11.2) * (b.r - b.l), y = (v: number) => b.b - ((v + 5) / 10.6) * (b.b - b.t);
        return (
          <>
            <Axes x={x} y={y} box={b} />
            {F.xy.map(([a, c], j) => { const wrong = q.groups[j] !== F.y[j]; return <circle key={j} cx={r2(x(a))} cy={r2(y(c))} r={wrong ? 4.6 : 4} fill={INKS[q.groups[j]]} stroke={wrong ? "var(--bad)" : "none"} strokeWidth={1.8} opacity={0.88} />; })}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="points in the right group" value={pct(q.right)} color={q.right > 0.9 ? "var(--good)" : q.right < 0.6 ? "var(--bad)" : undefined} note="guessing gets about a third" />
        <Tile label="distance inside a group" value={own.toFixed(1)} note="on average, all columns" />
        <Tile label="distance to another group" value={other.toFixed(1)} note={`${Math.round((other / own - 1) * 100)}% further`} />
      </div>
      <div role="status" style={say}>{d === 0 ? "Two columns, three clear groups. The few red rings lie where two groups touch." : q.right > 0.9 ? `${d} columns of noise, and the groups are still there${way === "as it is" ? ", because the useful columns spread wider than the useless ones" : way.startsWith("two") ? ". PCA threw most of the noise away first" : ""}.` : way.startsWith("every") ? `Now every column has the same say. Two votes for the groups, ${d} against. In this picture the groups are as clear as ever, but k-means doesn’t see this picture.` : `The noise of ${d} columns adds up. In all ${d + 2} together, everybody is about equally far from everybody.`}</div>
    </LabBox>
  );
}
