"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, num, pct } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// Seconds to train and to answer, measured on one processor thread (scripts/second_cases.py, part "clock").
type Row = { train: number; "answer 1000": number; off: number; kept: number };
const C = facts.clock as unknown as { rows: number[]; ways: Record<string, Row[]>; luck: number };
const secs = (s: number) => (s < 1 ? `${Math.round(s * 1000)} ms` : s < 90 ? `${s.toFixed(1)} s` : s < 5400 ? `${Math.round(s / 60)} min` : s < 172800 ? `${Math.round(s / 3600)} hours` : `${Math.round(s / 86400)} days`);
export function BigTableLab() {
  const [i, setI] = useState(0), n = C.rows[i], W = Object.keys(C.ways), top = C.ways[W[0]].at(-1)!.train, a = C.ways[W[0]][i], b = C.ways[W[1]][i];
  return (
    <LabBox accent="var(--c-regression)">
      <Slider label="rows in the table" show={num(n)} value={i} min={0} max={C.rows.length - 1} step={1} onChange={setI} />
      {W.map((k, j) => { const q = C.ways[k][i]; return (
        <div key={k} style={{ margin: "14px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 14, marginBottom: 4 }}><span>{k}</span><b style={{ whiteSpace: "nowrap" }}>{secs(q.train)}</b></div>
          <div style={{ height: 24, borderRadius: 7, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", minWidth: 3, width: pct(q.train / top, 1), background: j ? "var(--mark-trees)" : "var(--lab)", borderRadius: 7, transition: "width var(--t-3) var(--glide)" }} /></div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 3 }}>off by {q.off.toFixed(2)} on new rows, {secs(q["answer 1000"] / 1000)} for 1,000 answers, keeps {num(q.kept)} rows</div>
        </div>); })}
      <div style={row}>
        <Tile label="training takes" value={`${(a.train / b.train).toFixed(a.train / b.train < 10 ? 1 : 0)}× as long`} note="exact against landmarks" />
        <Tile label="answering takes" value={`${(a["answer 1000"] / b["answer 1000"]).toFixed(0)}× as long`} />
        <Tile label="and misses by" value={`${Math.round((1 - a.off / b.off) * 100)}% less`} note={`the noise alone is ${C.luck.toFixed(2)}`} />
      </div>
      <div role="status" style={say}>{n <= 1000 ? "On a small table, take the exact one. You won’t notice the difference in time." : n < 8000 ? "Twice the rows, about four times the wait. The other one hardly notices." : "It’s still the better model. The question is whether you can wait, today and for every single answer."}</div>
    </LabBox>
  );
}
