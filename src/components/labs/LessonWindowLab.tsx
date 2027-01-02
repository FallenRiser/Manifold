"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/seqFacts.json";

// One symbol to remember, many random ones, then the question. The state runs through all of them, the lesson only goes
// back a few steps. What networks trained that way achieved was measured by scripts/seq_cases.py, part "cut".

const C = facts.cut as unknown as Record<string, { mean: number; starts: number[] }>;
export const LAGS = [20, 40, 80] as const, BACKS = [1, 5, 20, 0] as const;
export const result = (kind: string, lag: number, back: number) => C[`${kind} ${lag} ${back}`];

export function LessonWindowLab() {
  const [lag, setLag] = useState<20 | 40 | 80>(20);
  const [back, setBack] = useState<1 | 5 | 20 | 0>(5);
  const n = lag + 2, learns = back || n, hears = learns >= n, r = result("GRU", lag, back), won = r ? r.starts.filter((v) => v > 0.95).length : 0;
  return (
    <LabBox>
      <Choose label="where the clue stands" value={lag} options={LAGS.map((l) => [l, `clue ${l + 1} steps back`] as const)} onChange={setLag} />
      <div style={{ marginTop: 9 }}><Choose label="how far the lesson goes back" value={back} options={[[1, "lesson: 1 step"], [5, "5 steps"], [20, "20 steps"], [0, "all the way"]] as const} onChange={setBack} /></div>
      <div role="img" aria-label={`${n} steps, the last ${learns} of them learn`} style={{ display: "flex", flexWrap: "wrap", gap: 4, margin: "16px 0 8px" }}>
        {Array.from({ length: n }, (_, i) => { const on = i >= n - learns, end = i === 0 || i === n - 1; return <span key={i} style={{ width: end ? 58 : 13, height: 26, borderRadius: 6, display: "grid", placeItems: "center", fontSize: 12.5, fontWeight: 700, color: "var(--ink)", background: on ? "color-mix(in srgb, var(--lab) 48%, var(--surface))" : "var(--surface-2)", boxShadow: `inset 0 0 0 1.5px ${i === 0 ? "var(--mark-neural)" : on ? "var(--lab)" : "var(--border)"}`, transition: "background var(--t-2) var(--glide)" }}>{i === 0 ? "clue" : i === n - 1 ? "which?" : ""}</span>; })}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>blue: this step hears about the mistake and learns. Grey: it only passes the state on</div>
      <div style={row}>
        <Tile label="states to keep for the lesson" value={learns} note={`of ${n} steps`} />
        <Tile label="does the clue’s step hear about it?" value={hears ? "yes" : "no"} color={hears ? "var(--good)" : "var(--bad)"} />
        <Tile label="GRU, after training" value={r ? pct(r.mean) : "not tested"} note={r ? `right. ${won} of 5 starts solved it` : undefined} color={r && r.mean > 0.95 ? "var(--good)" : undefined} />
      </div>
      <div role="status" style={say}>{!r ? "Going all the way back over 82 steps wasn’t tested." : hears ? "The whole way: the textbook case." : r.mean > 0.9 ? "The step that read the clue was never told anything. And still the network has learned to use it." : r.mean > 0.2 ? "It works from some starts and not from others." : "Too far. There’s no trace left that the last steps could strengthen."}</div>
    </LabBox>
  );
}
