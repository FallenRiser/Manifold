"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Tile, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/seeFacts.json";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";

// Four recipes for learning from pairs. The numbers are measured (scripts/see_cases.py, part "collapse"); the ring of arrows is a
// drawing with the measured spread, since the real arrows have 32 numbers.

type C = { spread: number; "right with 50 labels": number };
export const C_ = facts.collapse as unknown as Record<string, C>;
const NAMES = [["only pull", "only pull"], ["guess, both sides move", "predictor, both learn"], ["guess, one side held still", "predictor, one side still"], ["push", "pull and push"]] as const;

export function CollapseLab() {
  const [k, setK] = useState<string>("only pull");
  const q = C_[k], H = 260, best = Math.max(...NAMES.map(([n]) => C_[n]["right with 50 labels"])), r = mulberry32(4), a = Array.from({ length: 70 }, () => { const s = Math.min(1, q.spread), x = 1 - s + s * bell(r) * 0.9, y = s * bell(r) * 0.9; return Math.atan2(y, x); });
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="recipe" value={k} options={NAMES} onChange={setK} />
      <Plot h={H} label={`Arrows with a spread of ${q.spread}`} style={{ marginTop: 12 }}>
        {(w) => { const R = H / 2 - 22, x = (t: number, m = 1) => r2(w / 2 + Math.cos(t) * R * m), y = (t: number, m = 1) => r2(H / 2 - Math.sin(t) * R * m); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" /><circle cx={r2(w / 2)} cy={H / 2} r={R} fill="none" stroke="var(--border-strong)" />{a.map((t, i) => <g key={i}><line x1={r2(w / 2)} y1={H / 2} x2={x(t, 0.96)} y2={y(t, 0.96)} stroke="var(--lab)" strokeWidth={1} opacity={0.25} /><circle cx={x(t)} cy={y(t)} r={5} fill="var(--lab)" opacity={0.75} /></g>)}</>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0 11px" }}>Each dot is a picture. A sketch in the plane with the measured spread; the real arrows have 32 numbers.</div>
      <div style={row}><Tile label="spread" value={q.spread.toFixed(2)} note="0: all the same, 1: in all directions" color={q.spread < 0.2 ? "var(--bad)" : "var(--good)"} /><Tile label="right with 50 labels" value={pct(q["right with 50 labels"])} color={q["right with 50 labels"] === best ? "var(--good)" : undefined} /></div>
      <div role="status" style={say}>{q.spread < 0.2 ? "Practically all pictures get the same arrow. The loss is wonderful, and the arrows say nothing." : k === "push" ? "Everybody pushes everybody else away except their twin. So the arrows spread out." : "Nobody pushes, and the arrows still don’t fall together."}</div>
    </LabBox>
  );
}
