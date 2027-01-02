"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import data from "@/data/more/runs.json";

// Ten real runs of a small network on digits, as somebody tinkers with it (scripts/more_cases.py, part "runs"). Pick two
// and see whether they can be compared at all.
type Run = { step: number; width: number; batch: number; rows: string; start: number; right: number; fresh: number };
const D = data as unknown as { runs: Run[]; "same settings": { from: number; to: number } };
const COL = [["rows", "rows"], ["step", "step size"], ["width", "width"], ["batch", "batch"], ["start", "start"]] as const, LUCK = D["same settings"].to - D["same settings"].from;
export function RunNotebookLab() {
  const [p, setP] = useState<number[]>([1, 3]), a = D.runs[p[0]], b = D.runs[p[1]], off = COL.filter(([k]) => a[k] !== b[k]), gap = Math.abs(a.right - b.right), tap = (i: number) => setP(p.includes(i) ? p : [p[1], i]);
  const cell: React.CSSProperties = { padding: "7px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" };
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 8 }}>Tap two runs to compare them. The latest two you tapped count.</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, margin: 0 }}>
          <thead><tr>{["run", ...COL.map((c) => c[1]), "right"].map((h, i) => <th key={h} style={{ ...cell, textAlign: i < 2 ? "left" : "right", fontSize: 12.5, fontWeight: 600, color: "var(--muted)", borderBottom: "1px solid var(--border-strong)" }}>{h}</th>)}</tr></thead>
          <tbody>
            {D.runs.map((r, i) => { const on = p.includes(i); return (
              <tr key={i} onClick={() => tap(i)} style={{ cursor: "pointer", background: on ? "color-mix(in srgb, var(--lab) 14%, transparent)" : undefined, borderBottom: "1px solid var(--border)" }}>
                <td style={{ ...cell, textAlign: "left" }}><button type="button" aria-pressed={on} aria-label={`run ${i + 1}`} onClick={(e) => { e.stopPropagation(); tap(i); }} style={{ background: on ? "var(--lab)" : "var(--surface-2)", color: on ? "var(--canvas)" : "var(--ink)", border: 0, borderRadius: 7, minWidth: 28, padding: "3px 7px", fontWeight: 650, cursor: "pointer" }}>{i + 1}</button></td>
                {COL.map(([k]) => <td key={k} style={{ ...cell, textAlign: k === "rows" ? "left" : "right", fontWeight: on && a[k] !== b[k] ? 750 : 400, color: on && a[k] !== b[k] ? "var(--ink)" : "var(--muted)", textDecorationLine: on && a[k] !== b[k] ? "underline" : "none", textDecorationColor: "var(--lab)", textUnderlineOffset: 4 }}>{r[k]}</td>)}
                <td style={{ ...cell, fontWeight: 650, color: "var(--ink)" }}>{pct(r.right, 1)}</td>
              </tr>); })}
          </tbody>
        </table>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label="settings that differ" value={off.length} note={off.map((c) => c[1]).join(", ")} color={off.length === 1 ? "var(--good)" : "var(--bad)"} /><Tile label="difference in the score" value={`${(gap * 100).toFixed(1)} points`} /><Tile label="luck of the start alone" value={`up to ${(LUCK * 100).toFixed(0)} points`} note="12 starts, same settings" /></div>
      <div role="status" style={say}>{off.length > 1 ? "Several things changed at once. Even if the difference is large, you can’t say which of them did it." : off[0][0] === "start" ? "Only the start differs. Whatever you see here is luck. Remember its size." : gap <= LUCK ? `Only the ${off[0][1]} differs, so the comparison is fair. But the difference is no larger than luck. Repeat both with other starts before you say anything.` : off[0][0] === "rows" ? "Only the rows differ, and the difference is far larger than luck. That’s a finding: cleaning the labels did it." : `Only the ${off[0][1]} differs, and the difference is larger than luck. That’s a finding. A second start would make it safe.`}</div>
    </LabBox>
  );
}
