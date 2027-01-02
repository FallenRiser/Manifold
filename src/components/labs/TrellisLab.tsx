"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Tile, row, say, pct, r2 } from "@/components/labKit";
import { bestPath } from "@/lib/bestpath";
import data from "@/data/more/bestpath.json";

// A cat with a noisy collar: asleep, awake or out. Six readings of your choice, and the best path through the three states.
// The same chances as in scripts/more_cases.py, part "bestpath".
const D = data as unknown as { change: number[][]; sensor: number[][]; start: number[] };
const STATE = ["asleep", "awake", "out"], SEEN = ["still", "moving", "far away"], N = 7;
const SETS: [string, number[]][] = [["a quiet night", [0, 0, 1, 0, 0, 0, 0]], ["a walk", [0, 1, 2, 2, 1, 0, 0]], ["one odd reading", [0, 0, 0, 2, 0, 0, 0]], ["a jumble", [1, 2, 0, 2, 0, 1, 2]]];
export function TrellisLab() {
  const [seen, setSeen] = useState(SETS[2][1]), [ask, setAsk] = useState(0), E = seen.map((o) => D.sensor.map((r) => r[o])), best = bestPath(E, D.change, D.start), alone = E.map((e) => e.indexOf(Math.max(...e)));
  const over = alone.filter((s, t) => s !== best.path[t]).length;
  const show = ask ? best.path : alone, broken = show.slice(1).filter((s, t) => D.change[show[t]][s] === 0).length, set = SETS.findIndex(([, v]) => v.join() === seen.join());
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="readings" value={set} options={SETS.map(([n], i) => [i, n] as const)} onChange={(i) => setSeen(SETS[i][1])} />
      <div style={{ height: 8 }} />
      <Choose label="how to decide" value={ask} options={[[0, "each reading on its own"], [1, "the best whole path"]] as const} onChange={setAsk} />
      <div style={{ height: 12 }} />
      <Plot h={250} label={`Seven readings and three states. The path: ${show.map((s) => STATE[s]).join(", ")}`}>{(w) => {
        const x = (t: number) => 70 + t * ((w - 100) / (N - 1)), y = (s: number) => 30 + s * 62;
        return (
          <>
            {STATE.map((s, i) => <text key={s} x={4} y={y(i) + 5} fontSize={14} fontWeight={600} fill="var(--ink)">{s}</text>)}
            {seen.slice(1).map((_, t) => STATE.map((_a, i) => STATE.map((_b, j) => { const c = D.change[i][j], on = show[t] === i && show[t + 1] === j; return (c > 0 || on) && <line key={`${t}${i}${j}`} x1={r2(x(t) + 13)} y1={y(i)} x2={r2(x(t + 1) - 13)} y2={y(j)} stroke={on ? (c ? "var(--lab)" : "var(--bad)") : "var(--border-strong)"} strokeWidth={on ? 4 : r2(0.6 + 2.2 * c)} strokeDasharray={on && !c ? "6 4" : undefined} opacity={on ? 1 : 0.5} />; })))}
            {seen.map((_, t) => STATE.map((_a, i) => { const on = show[t] === i; return <g key={`${t}${i}`}><circle cx={r2(x(t))} cy={y(i)} r={on ? 14 : 11} fill={on ? "var(--lab)" : "var(--canvas)"} stroke={on ? "var(--lab)" : "var(--border-strong)"} strokeWidth={1.6} /><text x={r2(x(t))} y={y(i) + 4} textAnchor="middle" fontSize={11} fill={on ? "var(--surface)" : "var(--muted)"}>{(E[t][i] * 100).toFixed(0)}</text></g>; }))}
            {seen.map((o, t) => <g key={t} style={{ cursor: "pointer" }} onClick={() => setSeen(seen.map((v, k) => (k === t ? (v + 1) % 3 : v)))}><rect x={r2(x(t) - Math.min(30, (w - 100) / 13))} y={196} width={r2(2 * Math.min(30, (w - 100) / 13))} height={30} rx={8} fill={["var(--surface-2)", "color-mix(in srgb, var(--mark-trees) 34%, var(--canvas))", "color-mix(in srgb, var(--mark-data) 40%, var(--canvas))"][o]} /><text x={r2(x(t))} y={215} textAnchor="middle" fontSize={w < 420 ? 10 : 12} fill="var(--ink)">{w < 420 ? ["still", "move", "far"][o] : SEEN[o]}</text></g>)}
            <text x={4} y={215} fontSize={12.5} fill="var(--muted)">seen</text>
            <text x={r2(w / 2 + 20)} y={245} textAnchor="middle" fontSize={12.5} fill="var(--muted)">tap a reading to change it</text>
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="impossible steps" value={broken} color={broken ? "var(--bad)" : "var(--good)"} note="asleep and out, without waking up" /><Tile label="the path" value={<span style={{ fontSize: 16 }}>{show.map((s) => ["S", "W", "O"][s]).join(" ")}</span>} note="S asleep, W awake, O out" /></div>
      <div role="status" style={say}>{!ask ? (broken ? `The red steps can’t happen: a cat that’s asleep doesn’t go out without waking up first. Each reading for itself is reasonable, and together they’re nonsense.` : "Nothing impossible this time. Change a few readings.") : best.path.join() === alone.join() ? "Here, both ways agree." : over === 1 ? "One reading is overruled, because its neighbours make it unlikely." : `${over} readings are overruled, because their neighbours make them unlikely.`}</div>
    </LabBox>
  );
}
