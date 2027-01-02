"use client";

import { useState } from "react";
import { LabBox, Plot, Tile, doIt, row, say, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// One table of 400 rows and one model. Each press splits it anew; 200 splits are stored (scripts/second_cases.py, part "luck").
const L = facts.luck as unknown as { one: number[]; five: number[]; true: number };
const LO = 0.76, HI = 0.89;

export function SplitLuckLab() {
  const [n, setN] = useState(1), [seen, setSeen] = useState(false), one = L.one.slice(0, n), five = L.five.slice(0, n);
  const p = (v: number) => `${(v * 100).toFixed(1)}%`;
  return (
    <LabBox accent="var(--c-metrics)">
      <div style={{ ...row, alignItems: "center" }}>
        <button type="button" style={doIt} onClick={() => setN(Math.min(200, n + 1))} disabled={n >= 200}>Split again</button>
        <button type="button" className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setN(Math.min(200, n + 20))} disabled={n >= 200}>20 more</button>
        <button type="button" className={`pick${seen ? " on" : ""}`} aria-pressed={seen} style={seen ? undefined : { background: "var(--surface-2)" }} onClick={() => setSeen(!seen)}>Show the truth</button>
      </div>
      {([["one split: 320 rows to learn, 80 to test", one, 0.0125], ["five folds: every row is tested once", five, 0.0025]] as const).map(([name, V, bin], k) => (
        <div key={name} style={{ marginTop: 14 }}>
          <div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 2 }}>{name}</div>
          <Plot h={128} label={`${name}: ${n} results`}>{(w) => {
            const x = (v: number) => 8 + ((v - LO) / (HI - LO)) * (w - 16), pile: Record<number, number> = {}, tall = Math.max(...Object.values(V.reduce((m: Record<number, number>, v) => { const b = Math.round(v / bin); m[b] = (m[b] ?? 0) + 1; return m; }, {}))), step = Math.min(9, 84 / tall);
            return (
              <>
                <line x1={4} x2={w - 4} y1={104} y2={104} stroke="var(--border-strong)" />
                {[0.78, 0.8, 0.82, 0.84, 0.86, 0.88].map((t) => <text key={t} x={r2(x(t))} y={121} textAnchor="middle" fontSize={12} fill="var(--muted)">{Math.round(t * 100)}%</text>)}
                {V.map((v, i) => { const b = Math.round(v / bin), h = (pile[b] = (pile[b] ?? 0) + 1); return <circle key={i} cx={r2(x(v))} cy={r2(104 - (h - 0.5) * step)} r={i === n - 1 ? 5 : r2(Math.max(1.6, Math.min(4, step * 0.5)))} fill={i === n - 1 ? "var(--ink)" : k ? "var(--good)" : "var(--lab)"} />; })}
                {seen && <><line x1={r2(x(L.true))} x2={r2(x(L.true))} y1={6} y2={104} stroke="var(--bad)" strokeWidth={2.2} strokeDasharray="5 4" /></>}
              </>
            );
          }}</Plot>
        </div>
      ))}
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="this one split says" value={p(one[n - 1])} note={`so far ${p(Math.min(...one))} to ${p(Math.max(...one))}`} />
        <Tile label="these five folds say" value={p(five[n - 1])} note={`so far ${p(Math.min(...five))} to ${p(Math.max(...five))}`} />
        <Tile label="the truth" value={seen ? p(L.true) : "?"} note={seen ? "tested on 100,000 new rows" : "covered"} />
      </div>
      <div role="status" style={say}>{n < 10 ? "Same rows, same model, another shuffle. Press a few more times and watch the upper row." : seen ? "Both rows sit to the right of the truth. More shuffling narrows the lower pile, but it can’t repair the luck of these particular 400 rows." : "The upper row is wide. If somebody shows you a single split, you’re looking at one dot of it, and you don’t know which."}</div>
    </LabBox>
  );
}
